"""llama-swap's 404 'no router for requested model' classifies as model_not_found (carried patch).

Without the pattern the error fell to the generic branch and burned three retries on a
deterministic failure — the same class already fixed for OpenRouter (#58446) and NVIDIA NIM
(#78796). Lives in its own file so the upstream test_error_classifier.py keeps its
line-count ratchet base (and stops absorbing carried-patch conflicts on rebase).
"""
from types import SimpleNamespace

from agent.error_classifier import FailoverReason, classify_api_error


class MockAPIError(Exception):
    """Simulates an OpenAI SDK APIStatusError (subset the classification reads)."""
    def __init__(self, message, status_code=None, body=None):
        super().__init__(message)
        self.status_code = status_code
        self.body = body or {}
        self.response = SimpleNamespace(headers={})


def test_404_llama_swap_no_router_is_model_not_found():
    body = {
        "src": "llama-swap",
        "error": {
            "message": "no router for requested model",
            "type": "invalid_request_error",
            "param": None,
            "code": "not_found",
        },
    }
    e = MockAPIError(f"Error code: 404 - {body}", status_code=404, body=body)
    result = classify_api_error(
        e, provider="custom", model="qwopus", base_url="http://macbookpro:8999/v1"
    )
    assert result.reason == FailoverReason.model_not_found
    assert result.retryable is False
    assert result.should_fallback is True
