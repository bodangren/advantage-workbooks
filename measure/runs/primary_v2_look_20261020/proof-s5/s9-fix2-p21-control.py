# Gate F2-G4 control (track primary_v2_look_20261020, task S9.F2.3): runs toc_reading of check P21 on one PDF. Usage: S6_BOOK=<book> python3 -I -B s9-fix2-p21-control.py <label> <pdf>
import sys, importlib.util
sys.path.insert(0, '/home/daniebo/Desktop/Workbooks/measure/runs/primary_v2_look_20261020/proof-s5')
spec = importlib.util.spec_from_file_location('checks_s6', '/home/daniebo/Desktop/Workbooks/measure/runs/primary_v2_look_20261020/proof-s5/checks-s6.py')
m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
label = sys.argv[1]; pdf = sys.argv[2]
ok, line = m.toc_reading(pdf, label)
print(('PASS ' if ok else 'FAIL ') + line)
sys.exit(0 if ok else 1)
