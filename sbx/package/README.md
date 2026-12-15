# PenguinBox

Persistent sandboxes for AI agents, running on infrastructure in your own Google Cloud project.

Each sandbox is a small, isolated virtual machine where your agent can install packages, execute commands, work with existing codebases and edit files. PenguinBox preserves your sandbox's state between messages and automatically pauses idle sandboxes to reduce unnecessary resource consumption.

Your agent's working environment lives in the cloud, independently of your local computer.

## 1. Install

```bash
pip install penguinbox
```

You also need the Google Cloud CLI installed and authenticated:

```bash
gcloud auth login
gcloud config set project <project-id>
```

Make sure billing is enabled for your selected Google Cloud project.

## 2. Set up your host

```bash
penguinbox install
```

This provisions the host VM in your Google Cloud project. Installation takes approximately 15–20 minutes and is safe to rerun.

PenguinBox saves the host's address and admin key in `~/.config/penguinbox/config.toml`, readable only by you.

## 3. Create an agent

```bash
penguinbox init my-bot
```

The generated `my-bot/agent.py` contains a working OpenAI agent: an `@agent` function that receives the user's message, conversation history and a sandbox, and returns a response.

Add your OpenAI API key to `my-bot/secrets.env`:

```env
OPENAI_API_KEY=sk-...
```

Your agent code does not need to reference the key directly.

During local development, PenguinBox provides the real key through the environment. Once deployed, the agent receives a token for the current turn, which the host's key proxy exchanges for your real key. The deployed agent never sees your actual model API key.

## 4. Try it on your computer

```bash
cd my-bot
pip install -r requirements.txt
penguinbox dev
```

Each line you type is one message, executed against a real sandbox with the same conversation history your agent receives once deployed.

You can modify `agent.py` to customize your agent's behavior, tools and instructions.

Running `/quit` destroys the sandbox.

## 5. Deploy your agent

```bash
penguinbox deploy
```

This sends your agent folder and its `secrets.env` to your host and makes it the agent responsible for answering messages.

If your agent does not start with `python agent.py`, specify a custom entry point:

```bash
penguinbox deploy --cmd "python -m mybot"
```

Deploying restarts the host's API, which interrupts any turn currently in progress.

To update an API key, edit `secrets.env` and deploy again.

## 6. Talk to your agent and observe its execution

Start a conversation with your deployed agent:

```bash
penguinbox chat
```

PenguinBox creates a sandbox and sends each message you type to your agent.

To inspect your sandboxes, conversations and execution steps, open the dashboard:

```bash
penguinbox dashboard
```

The dashboard shows every sandbox, turn and execution step, including a replay of what the model received at each step.

Your admin key is handled on your computer and never reaches the browser.

**Important:** Running `/quit` in a conversation destroys its associated sandbox, including its working environment and files.

## 7. Work with an existing GitHub repository

Each new sandbox starts with its own isolated Linux filesystem. Your local project files are not automatically transferred into the sandbox.

To use your agent for software development, first prepare its coding environment.

Start a conversation:

```bash
penguinbox chat
```

Provide your agent with a public GitHub repository:

> Clone https://github.com/owner/repository.git into /root/project. Read the README, inspect the project structure and install the dependencies required to develop and test the application.

Once your agent has prepared the environment, assign it a coding task:

> Retrieve the requirements from https://github.com/owner/repository/issues/42. Implement the requested changes in the existing repository, run the relevant tests and report your results.

Your agent must have the appropriate tools to retrieve issue details and execute Git commands inside the sandbox.

Your repository, installed dependencies and file changes persist between messages within the same sandbox, including across pause and resume cycles. You do not need to clone your repository again for every message.

Public GitHub repositories can be cloned without authentication. Private repositories require additional authentication and environment configuration, which PenguinBox does not currently provide out of the box.

## 8. Run workloads independently of your computer

Once deployed, your agent executes on your Google Cloud infrastructure instead of relying on your laptop to perform its work.

For example, ask your agent to start a long-running background process:

> Start a background process that creates a numbered text file containing the current timestamp every five seconds. Return its PID and keep the process running after your turn finishes.

You can later ask your agent to inspect the generated files or verify whether the original process is still running.

Your deployed workload is independent of your local computer's internet connection.

PenguinBox automatically manages sandbox pausing and resumption. When a sandbox is paused, its execution state is preserved, but its processes do not actively execute until the sandbox resumes.

## 9. Bring your own agent

PenguinBox provides the infrastructure, isolated execution environments and sandbox lifecycle management. You define your agent's behavior, tools, project context and development workflow.

You can customize the generated `agent.py` or integrate an existing agent with PenguinBox.

Read the [Agent Contract](https://github.com/kiyashahidi9/capstone-project-sandboxes/blob/main/sbx/docs/agent_contract.md) for details about:

- What the `@agent` function receives and returns.
- Sandbox operations available to your agent.
- Model API key management.
- Agent execution limits.
- How to integrate an existing agent without the decorator.

## 10. Use sandboxes from your own code

PenguinBox also exposes a Python SDK for programmatically managing sandboxes.

```python
from penguinbox import Sandbox

sandbox = Sandbox.create()

sandbox.write_file("/root/hello.py", "print('hello')")

print(sandbox.exec("python /root/hello.py")["stdout"])

sandbox.destroy()
```

`Sandbox.create()` discovers your host using the address and admin key saved during installation. Your code requires an active connection to the host.

To connect to another host, pass `api=` and `token=`, or configure the `SANDBOX_API` and `SANDBOX_ADMIN_KEY` environment variables.

The saved admin key is only sent to its associated host address.

| Method | Description |
|---|---|
| `Sandbox.create()` | Creates a new sandbox |
| `sandbox.exec(cmd)` | Executes a shell command and returns exit code, stdout and stderr |
| `sandbox.read_file(path)` | Reads a file's contents as text |
| `sandbox.write_file(path, text)` | Creates or replaces a file |
| `sandbox.send_message(text)` | Sends a message to the deployed agent |
| `sandbox.subscribe()` | Streams conversation events as they happen |
| `sandbox.pause()` | Pauses the sandbox |
| `sandbox.resume()` | Resumes the sandbox |
| `sandbox.destroy()` | Deletes the sandbox |

Every call raises `SandboxError` when the host returns an error. Its status and detail explain the reason.

## License

MIT
