from pathlib import Path
import cProfile
import pstats
from app.services import generate_questions

def workload():
    for _ in range(5000):
        generate_questions("React Hooks & Effects", 10)

out=Path(__file__).resolve().parents[1]/"reports"/"profile_services.txt"
out.parent.mkdir(exist_ok=True)
prof=cProfile.Profile()
prof.enable(); workload(); prof.disable()
with out.open("w",encoding="utf-8") as f:
    stats=pstats.Stats(prof,stream=f).sort_stats("cumulative")
    stats.print_stats(30)
print(out)
