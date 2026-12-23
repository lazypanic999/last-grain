import numpy as np, os, functools
D='/tmp/mh/makehuman/makehuman/data/'
def load():
    c='/tmp/mh/base.npz'
    V=[];F=[];G=[];g=None;names=[]
    for l in open(D+'3dobjs/base.obj'):
        p=l.split()
        if not p: continue
        if p[0]=='v': V.append([float(x) for x in p[1:4]])
        elif p[0]=='g': g=p[1]; names.append(g) if g not in names else None
        elif p[0]=='f': F.append([int(x.split('/')[0])-1 for x in p[1:]]); G.append(names.index(g))
    return np.array(V),F,np.array(G),names
V0,F0,G0,N0=load()
@functools.lru_cache(None)
def target(n):
    I=[];X=[]
    for l in open(D+'targets/'+n+'.target'):
        if l[0]=='#' or not l.strip(): continue
        p=l.split(); I.append(int(p[0])); X.append([float(a) for a in p[1:4]])
    return np.array(I,int),np.array(X).reshape(-1,3)
def add(V,n,w):
    if not w: return
    I,X=target(n)
    if len(I): V[I]+=X*w
faces=lambda name:[f for f,g in zip(F0,G0) if N0[g]==name]
def verts(name): return np.unique(np.concatenate([np.array(f) for f in faces(name)]))
