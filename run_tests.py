from pathlib import Path
import subprocess, sys

root=Path(__file__).resolve().parent
commands=[
    (root/"backend", [sys.executable,"-m","pytest","-q","tests/test_services_and_validation.py","tests/test_api_contract.py"]),
    (root/"frontend", ["npm","test"]),
]
failed=False
for cwd,cmd in commands:
    print(f"\n>>> {' '.join(cmd)}  [cwd={cwd}]")
    result=subprocess.run(cmd,cwd=cwd)
    if result.returncode:
        failed=True
print("\nWeek 5 test run:", "FAILED" if failed else "PASSED")
raise SystemExit(1 if failed else 0)
