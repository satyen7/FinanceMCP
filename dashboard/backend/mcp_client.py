import json
import os
import sys
from contextlib import AsyncExitStack

from mcp import ClientSession
from mcp.client.stdio import StdioServerParameters, stdio_client


class PortfolioMCPClient:
    def __init__(self):
        self.session: ClientSession | None = None
        self._exit_stack: AsyncExitStack | None = None

    async def connect(self, server_script: str, csv_path: str) -> None:
        self._exit_stack = AsyncExitStack()
        params = StdioServerParameters(
            command=sys.executable,
            args=[server_script],
            env={**os.environ, "PORTFOLIO_CSV_PATH": csv_path},
        )
        read, write = await self._exit_stack.enter_async_context(stdio_client(params))
        self.session = await self._exit_stack.enter_async_context(
            ClientSession(read, write)
        )
        await self.session.initialize()

    async def disconnect(self) -> None:
        if self._exit_stack:
            await self._exit_stack.aclose()
            self._exit_stack = None
            self.session = None

    async def call_tool(self, name: str, arguments: dict | None = None):
        if not self.session:
            raise RuntimeError("MCP client not connected")
        result = await self.session.call_tool(name, arguments or {})
        if result.content:
            return json.loads(result.content[0].text)
        return None
