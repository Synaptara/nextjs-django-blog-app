import logging

from django.http import JsonResponse
from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import exception_handler

logger = logging.getLogger(__name__)

STATUS_CODE_MAP = {
    status.HTTP_400_BAD_REQUEST: ("VALIDATION_ERROR", "Invalid request data."),
    status.HTTP_401_UNAUTHORIZED: (
        "UNAUTHORIZED",
        "Authentication credentials were missing or invalid.",
    ),
    status.HTTP_403_FORBIDDEN: (
        "FORBIDDEN",
        "You do not have permission to perform this action.",
    ),
    status.HTTP_404_NOT_FOUND: ("NOT_FOUND", "The requested resource was not found."),
    status.HTTP_405_METHOD_NOT_ALLOWED: (
        "METHOD_NOT_ALLOWED",
        "This HTTP method is not allowed.",
    ),
}


def custom_exception_handler(exc, context):
    """
    Wraps all DRF and unexpected server exceptions into a single,
    consistent JSON structure:
    {
        "error": {
            "code": "...",
            "message": "...",
            "details": {...}
        }
    }
    """
    response = exception_handler(exc, context)

    # Unhandled Python exception -> return 500 JSON instead of HTML error page
    if response is None:
        logger.exception("Unhandled server exception: %s", exc)
        return Response(
            {
                "error": {
                    "code": "SERVER_ERROR",
                    "message": "An unexpected internal server error occurred.",
                    "details": {},
                }
            },
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )

    code, default_message = STATUS_CODE_MAP.get(
        response.status_code,
        ("API_ERROR", "An error occurred while processing your request."),
    )

    details = {}
    message = default_message

    if isinstance(response.data, dict):
        if "detail" in response.data:
            message = str(response.data["detail"])
            # Include any extra keys if present
            extra = {k: v for k, v in response.data.items() if k != "detail"}
            details = extra
        else:
            details = response.data
            # Use first field error as a helpful top-level message if available
            first_key = next(iter(response.data), None)
            if first_key is not None:
                first_val = response.data[first_key]
                if isinstance(first_val, list) and first_val:
                    message = str(first_val[0])
                elif isinstance(first_val, str):
                    message = first_val
    elif isinstance(response.data, list) and response.data:
        message = str(response.data[0])

    response.data = {
        "error": {
            "code": code,
            "message": message,
            "details": details,
        }
    }
    return response


def custom_404_view(request, exception=None):
    """Return uniform JSON 404 when a URL route does not exist."""
    return JsonResponse(
        {
            "error": {
                "code": "NOT_FOUND",
                "message": "The requested endpoint was not found.",
                "details": {},
            }
        },
        status=404,
    )


def custom_500_view(request):
    """Return uniform JSON 500 for unhandled Django-level errors."""
    return JsonResponse(
        {
            "error": {
                "code": "SERVER_ERROR",
                "message": "An unexpected internal server error occurred.",
                "details": {},
            }
        },
        status=500,
    )
