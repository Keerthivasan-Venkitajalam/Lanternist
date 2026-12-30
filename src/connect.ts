// How an agent is given lanternist. Nothing is written: you see the lines, and you add them.
export const CLIENTS = ['claude', 'codex', 'kiro', 'cursor', 'other'] as const;
// By its address, not by a bare name: on npm a name belongs to whoever took it first.
const SPEC = 'https://github.com/Keerthivasan-Venkitajalam/Lanternist/releases/latest/download/lanternist.tgz';
export type Client = (typeof CLIENTS)[number];
export function connect(client: Client, cli: string): string {
  // Started by npx, the file lies in a cache that is emptied one day. Then the agent has to go through npx too.
  const [command, first] = /[\\/]_npx[\\/]/.test(cli) ? ['npx', ['-y', SPEC]] : ['node', [cli]],
    args = [...first, 'mcp'],
    json = JSON.stringify({ mcpServers: { lanternist: { command, args } } }, null, 2),
    then = '\n\nThen say: make a film about this project with lanternist.';
  if (client === 'claude')
    return `Claude Code. Run this once:\n\n  claude mcp add --scope user lanternist -- ${command} ${first.map((a) => (command === 'node' ? JSON.stringify(a) : a)).join(' ')} mcp${then}`;
  if (client === 'codex')
    return `Codex. Add to ~/.codex/config.toml:\n\n[mcp_servers.lanternist]\ncommand = "${command}"\nargs = ${JSON.stringify(args)}\ntool_timeout_sec = 180${then}`;
  if (client === 'kiro') return `Kiro. Add to .kiro/settings/mcp.json:\n\n${json}${then}`;
  if (client === 'cursor') return `Cursor. Add to .cursor/mcp.json:\n\n${json}${then}`;
  return `Any MCP client. A stdio server:\n\n${json}${then}\n\nAn agent without MCP can use the command line: lanternist start <project>, then lanternist submit <project> answer.json.`;
}
