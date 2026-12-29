# Developer-only: the fifth set. Highlights, Shadows, Clarity and Dehaze look at the whole photo, and how that works can only be seen with many different ones: 48 small public photos, five settings each.
#   python3 set5.py photos5.json   ["path",...] (never commit the photos). Makes set5/, set5.json (number -> settings, as in set3.py), png5/ and zip files. Numbers start at 701.
import sys,os,json,shutil,zipfile,xml.dom.minidom;from PIL import Image
L=json.load(open(sys.argv[1]));json.dump({'P%02d'%i:[p,960] for i,p in enumerate(L)},open('photos5b.json','w'));sys.argv[1]='photos5b.json'
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import set2 as s2;xmp,photo,withcode,icc,PH=s2.xmp,s2.photo,s2.withcode,s2.icc,s2.PH
J=[dict(n=701+5*i+k,on=w,look=l,ms=[]) for i,w in enumerate(sorted(PH)) for k,l in enumerate((dict(hi=-100),dict(sh=100),dict(cl=100),dict(dh=100),dict(dh=-100)))]
if __name__=='__main__':
    for d in('set5','png5'):shutil.rmtree(d,ignore_errors=True);os.makedirs(d)
    half=701+5*(len(PH)//2)
    for j in J:
        d='momento-8-light-%d'%(1 if j['n']<half else 2);os.makedirs('set5/'+d,exist_ok=True);a=withcode(photo(*PH[j['on']]),j['n']);j['f']='%s/momento-%03d.jpg'%(d,j['n']);j['h'],j['w']=a.shape[:2];x=xmp(j['look'])
        xml.dom.minidom.parseString(x[x.index(b'<x:'):x.rindex(b'<?xpacket')]);Image.fromarray(a).save('set5/'+j['f'],quality=92,subsampling=0,icc_profile=icc,xmp=x)
        if not os.path.exists('png5/%s.png'%j['on']):Image.open('set5/'+j['f']).convert('RGB').save('png5/%s.png'%j['on'])
    json.dump(J,open('set5.json','w'))
    for d in sorted(os.listdir('set5')):
        with zipfile.ZipFile(d+'.zip','w',zipfile.ZIP_STORED) as z:
            for f in sorted(os.listdir('set5/'+d)):z.write('set5/%s/%s'%(d,f),'%s/%s'%(d,f))
        print(d,len(os.listdir('set5/'+d)),'files',sorted(os.listdir('set5/'+d))[0],round(os.path.getsize(d+'.zip')/1e6,1),'MB')
