# Project instructions

- 需求有歧义时，先列出疑点并确认后再编码。
- 只实现明确要求的 POC 范围，保持实现简单。
- Python 依赖使用 uv 和 `backend/pyproject.toml` 管理，不向全局 Python 安装项目依赖。
- 在受限的 Codex 环境中，从项目根目录运行 uv 时使用 `--cache-dir backend/.uv-cache`。
- 后端代码放在 `backend/app/`，测试放在 `backend/tests/`。
- 前端代码放在 `frontend/`；框架未确认前不要初始化框架。
- 客户需求、范围和验收条件记录在 `docs/requirements.md`。
- 不提交 `.env`、真实密钥、客户敏感数据或生成的虚拟环境。
- 添加新的运行时依赖前说明用途；修改后运行项目已配置的相关测试或检查。
