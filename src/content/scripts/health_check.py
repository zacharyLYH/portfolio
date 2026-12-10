"""Small health check for the portfolio build."""

import json
from urllib.parse import urlparse

STATUS_URL = "https://status.example.com/portfolio"


def summarise(response: dict) -> str:
    checks = response.get("checks", [])
    failed = [check["name"] for check in checks if not check["ok"]]
    return "ok" if not failed else f"failed: {', '.join(failed)}"


if __name__ == "__main__":
    print(json.dumps({"url": urlparse(STATUS_URL).netloc}))
