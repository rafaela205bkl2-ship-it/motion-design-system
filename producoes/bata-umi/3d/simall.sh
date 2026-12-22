# uso: simall.sh MESH TAG
for i in 0 1 2 3 4; do MESH=$1 OMP_NUM_THREADS=1 ../bl/bin/python sim.py $i $2 > sim$2$i.log 2>&1 & done; wait; ../bl/bin/python junta.py $2
