for i in $(seq 1 19); do o=$(node ../tool12/mcp.mjs status); if ! echo "$o" | grep -q "Ask again\|Ask status"; then break; fi; done; echo "$o" | head -40; df -m /c | tail -1
