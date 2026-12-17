# Install ConLens

Use Python 3.10 or later. Cloning the repository also gives you the scripts used throughout these tutorials.

## Create a virtual environment

```bash
git clone https://github.com/zh1peng/conlens.git
cd conlens
python -m venv .venv
```

Activate it in Windows PowerShell.

```powershell
.\.venv\Scripts\Activate.ps1
```

On macOS or Linux, run the following command instead.

```bash
source .venv/bin/activate
```

## Install and verify the package

Run both commands from the repository root. The second prints the installed version.

```bash
python -m pip install .
python -c "import conlens; print(conlens.__version__)"
```

If Python cannot import `conlens`, check that the environment is active and run `python -m pip show conlens` to locate the installation.

You’re ready to [run a complete analysis on simulated data](/guide/quick-start).

## Optional plotting tools

ConLens includes Matplotlib as a dependency. Install the following extra if you plan to use the Nilearn interface.

```bash
python -m pip install ".[nilearn]"
```
