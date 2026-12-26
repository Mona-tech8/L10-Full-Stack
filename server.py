import os
from urllib.parse import urlparse

from mcp.server.mcpserver import MCPServer
from mcp.server.transport_security import TransportSecuritySettings
from mcp.types import ToolAnnotations

READ_ONLY_ANNOTATIONS = ToolAnnotations(
    readOnlyHint=True,
    destructiveHint=False,
    idempotentHint=True,
    openWorldHint=False,
)

READING_LIST = [
    "The Clockwork Orchard",
    "Signals from the Quiet Reef",
    "Letters to a Paper Moon",
]

mcp = MCPServer("demo server")


@mcp.tool(annotations=READ_ONLY_ANNOTATIONS)
def identify() -> dict[str, str]:
    """Return the owner's first name and server label."""
    print("[tool] identify()", flush=True)
    return {"name": "Mona", "server": "demo server"}


@mcp.tool(annotations=READ_ONLY_ANNOTATIONS)
def get_reading_list() -> list[str]:
    """Return 3 made-up book titles."""
    print("[tool] get_reading_list()", flush=True)
    return list(READING_LIST)


def build_transport_security() -> TransportSecuritySettings:
    allowed_hosts = ["127.0.0.1:*", "localhost:*", "[::1]:*"]
    allowed_origins = [
        "http://127.0.0.1:*",
        "http://localhost:*",
        "http://[::1]:*",
    ]

    raw_tunnel_host = os.environ.get("TUNNEL_HOST", "").strip()
    if raw_tunnel_host:
        parsed = urlparse(
            raw_tunnel_host if "://" in raw_tunnel_host else f"https://{raw_tunnel_host}"
        )
        tunnel_host = parsed.netloc.strip("/")
        if tunnel_host:
            allowed_hosts.append(tunnel_host)
            allowed_origins.extend(
                [f"https://{tunnel_host}", f"http://{tunnel_host}"]
            )
            if ":" not in tunnel_host:
                allowed_hosts.append(f"{tunnel_host}:*")
                allowed_origins.extend(
                    [f"https://{tunnel_host}:*", f"http://{tunnel_host}:*"]
                )

    return TransportSecuritySettings(
        enable_dns_rebinding_protection=True,
        allowed_hosts=allowed_hosts,
        allowed_origins=allowed_origins,
    )


if __name__ == "__main__":
    mcp.run(
        transport="streamable-http",
        host="127.0.0.1",
        port=8000,
        streamable_http_path="/mcp",
        transport_security=build_transport_security(),
    )
