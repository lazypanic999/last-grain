# par.sh ad1,ad2.. : 4 işlemde böl
IFS=, read -ra A <<< "$1"; for k in 0 1 2 3; do L=""; for ((i=k;i<${#A[@]};i+=4)); do L+="${A[i]},"; done; [ -n "$L" ] && TH=1 python3 run.py ${L%,} 2>&1 | grep -v "^Fra\|Saved" & done; wait
