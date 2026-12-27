import json,glob,os
o=[]
for f in sorted(glob.glob('./json/*.json')):
    n=os.path.basename(f)[:-5];d=json.load(open(f));o.append(f"  b_{n}: "+json.dumps(d,separators=(',',':')).replace('"',"'"))
open('../../js/papeis_arte.js','w').write("// Gerado por ferramentas/papeis/junta.py. Não edite na mão.\n// Uma tira por papel em assets/papeis/. a0.. = andar, l0.. = luta (mesma ordem de poses.js), r0.. = retratos por expressão.\n// Cada quadro: [x, largura, altura, altura do boneco sem a roupa, sobra à esquerda, pontos de animação].\nexport const PAPEIS_ARTE = {\n"+',\n'.join(o)+"\n};\n")
