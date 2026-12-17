# 安装 ConLens

ConLens 需要 Python 3.10 或更高版本。教程使用仓库中的 `examples` 脚本，按以下步骤安装即可同时获得示例代码。

## 创建虚拟环境

```bash
git clone https://github.com/zh1peng/conlens.git
cd conlens
python -m venv .venv
```

在 Windows PowerShell 中激活环境。

```powershell
.\.venv\Scripts\Activate.ps1
```

在 macOS 或 Linux 中使用以下命令。

```bash
source .venv/bin/activate
```

## 安装并检查版本

在仓库根目录运行以下命令。第二条命令会输出已安装的 ConLens 版本号。

```bash
python -m pip install .
python -c "import conlens; print(conlens.__version__)"
```

如果提示找不到 `conlens`，请确认虚拟环境已激活，并用 `python -m pip show conlens` 检查安装位置。

安装完成后，可以[用模拟数据完成首次分析](/zh/guide/quick-start)。

## 可选依赖

常规绘图只需随 ConLens 安装的 Matplotlib。使用 Nilearn 接口时，再安装相应依赖。

```bash
python -m pip install ".[nilearn]"
```
