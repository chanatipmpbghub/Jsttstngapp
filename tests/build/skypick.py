# Picks 1,800 more COCO photos with sky and mountains for skynet.py, and notes which parts of a photo are mountains or water. Run it in the folder that holds coco/: pan.zip is the file with the COCO panoptic labels
import json,zipfile,random,os
z=zipfile.ZipFile('coco/pan.zip');d=json.load(z.open('annotations/panoptic_train2017.json'));C={c['id']:c['name'] for c in d['categories']};N={v:k for k,v in C.items()};I={i['id']:i for i in d['images']}
print([n for n in C.values() if any(k in n for k in('sky','mount','sea','water','river','tree','grass','hill','snow','sand','fog','dirt'))])
sky=[k for k,v in C.items() if v.startswith('sky')];mt=[k for k,v in C.items() if v.startswith('mountain')];far=mt+[k for k,v in C.items() if v.split('-')[0] in('sea','water','river')];old={l[0] for l in json.load(open('coco/list.json'))};R=[];M={}
for a in d['annotations']:
    i=I[a['image_id']];n=i['width']*i['height'];s=[g for g in a['segments_info'] if g['category_id'] in sky];m=[g for g in a['segments_info'] if g['category_id'] in mt];f=[g['id'] for g in a['segments_info'] if g['category_id'] in far];A=lambda l:sum(g['area'] for g in l)/n
    if s and m:M[a['file_name']]=(f,A(m))
    if s and m and .08<A(s)<.8 and A(m)>.05 and a['file_name'] not in old:R.append([a['file_name'],[g['id'] for g in s],A(s)])
random.Random(4).shuffle(R);print(len(R),'with mountains, new;',sum(k in M for k in old),'in the old list');R=R[:1800];json.dump(R,open('coco/list2.json','w'));json.dump({k:v[0] for k,v in M.items() if k in old or k in {r[0] for r in R}},open('coco/far.json','w'));open('coco/urls2.txt','w').write('\n'.join('https://s3.amazonaws.com/images.cocodataset.org/train2017/'+r[0].replace('.png','.jpg') for r in R))
