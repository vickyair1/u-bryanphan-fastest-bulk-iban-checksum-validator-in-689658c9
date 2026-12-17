// Fastest Bulk IBAN Checksum Validator in Node (make.fun entry).
// One pass over the input bytes. Head fast path for a compact CCdd start,
// slow path only for spaced/broken heads. Body: digit pairs and letter
// pairs folded into a running remainder, reduced mod 97 only when it passes
// 1e8 (one more pair fold between reductions; r stays under ~1e12, exact). Rearrangement algebra: moving
// CCdd to the end multiplies the body value by 10^6, and 10^6 mod 97 = 27,
// so validity is (body mod 97) === target, where target is folded from the
// head once. Invalid lines are skipped with the native newline search.
// Stripped length is derived from line span minus counted spaces, so the
// hot loop carries no length counter. Output is written as raw bytes.

const fs=require('fs');
const inp=process.argv[2],outp=process.argv[3];
let buf,n,name;
if(inp){buf=fs.readFileSync(inp);n=buf.length;}else{name=fs.readdirSync('/input')[0];buf=fs.readFileSync('/input/'+name);n=buf.length;}

let out=Buffer.allocUnsafe(n*2+1024),cap=out.length;
let i=0,o=0;
while(i<n){
 if(o+11>cap){const no=Buffer.allocUnsafe(cap*2);out.copy(no,0,0,o);out=no;cap=out.length;}
 let c1=buf[i],c2=buf[i+1],c3=buf[i+2],c4=buf[i+3];
 if(c1>=97&&c1<=122)c1-=32;
 if(c2>=97&&c2<=122)c2-=32;
 let head,start,sp=0;
 if(c1>=65&&c1<=90&&c2>=65&&c2<=90&&c3>=48&&c3<=57&&c4>=48&&c4<=57){
   start=i;i+=4;head=((1-(((c1-55)*3+(c2-55))*3+(c3-48)*10+c4-48)%97+97)*18)%97;
 }else{
   while(buf[i]===32)i++;
   if(i>=n)break;
   c1=buf[i];if(c1>=97&&c1<=122)c1-=32;
   if(c1<65||c1>90){out[o++]=88;out[o++]=88;out[o++]=32;out[o++]=73;out[o++]=78;out[o++]=86;out[o++]=65;out[o++]=76;out[o++]=73;out[o++]=68;out[o++]=10;const e=buf.indexOf(10,i);i=e<0?n:e+1;continue;}
   start=i;i++;
   while(buf[i]===32){sp++;i++;}
   c2=buf[i];if(c2>=97&&c2<=122)c2-=32;
   if(c2<65||c2>90){out[o++]=88;out[o++]=88;out[o++]=32;out[o++]=73;out[o++]=78;out[o++]=86;out[o++]=65;out[o++]=76;out[o++]=73;out[o++]=68;out[o++]=10;const e=buf.indexOf(10,i);i=e<0?n:e+1;continue;}
   i++;
   while(buf[i]===32){sp++;i++;}
   c3=buf[i];
   if(c3<48||c3>57){out[o++]=c1;out[o++]=c2;out[o++]=32;out[o++]=73;out[o++]=78;out[o++]=86;out[o++]=65;out[o++]=76;out[o++]=73;out[o++]=68;out[o++]=10;const e=buf.indexOf(10,i);i=e<0?n:e+1;continue;}
   i++;
   while(buf[i]===32){sp++;i++;}
   c4=buf[i];
   if(c4<48||c4>57){out[o++]=c1;out[o++]=c2;out[o++]=32;out[o++]=73;out[o++]=78;out[o++]=86;out[o++]=65;out[o++]=76;out[o++]=73;out[o++]=68;out[o++]=10;const e=buf.indexOf(10,i);i=e<0?n:e+1;continue;}
   i++;head=((1-(((c1-55)*3+(c2-55))*3+(c3-48)*10+c4-48)%97+97)*18)%97;
 }
 let r=0,bad=0,end=n;
 while(i<n){const c=buf[i];
  if(c>=48&&c<=57){const a=buf[i+1];if(a>=48&&a<=57){r=r*100+(c-48)*10+a-48;i+=2;}else{r=r*10+c-48;i++;}if(r>1e8)r%=97;}
  else if(c===32){sp++;i++;}
  else if(((c|32)-97)>>>0<26){const a=buf[i+1];if(a>=48&&a<=57){r=r*1000+((c&~32)-55)*10+a-48;i+=2;}else if(((a|32)-97)>>>0<26){r=r*10000+((c&~32)-55)*100+(a&~32)-55;i+=2;}else{r=r*100+(c&~32)-55;i++;}if(r>1e8)r%=97;}
  else if(c===10){end=i;i++;break;}
  else{bad=1;break;}
 }
 if(bad){const e=buf.indexOf(10,i);i=e<0?n:e+1;out[o++]=c1;out[o++]=c2;out[o++]=32;out[o++]=73;out[o++]=78;out[o++]=86;out[o++]=65;out[o++]=76;out[o++]=73;out[o++]=68;out[o++]=10;continue;}
 const len=end-start-sp;
 if(len>=15&&len<=34&&r%97===head){out[o++]=c1;out[o++]=c2;out[o++]=32;out[o++]=86;out[o++]=65;out[o++]=76;out[o++]=73;out[o++]=68;out[o++]=10;}
 else{out[o++]=c1;out[o++]=c2;out[o++]=32;out[o++]=73;out[o++]=78;out[o++]=86;out[o++]=65;out[o++]=76;out[o++]=73;out[o++]=68;out[o++]=10;}
}
fs.writeFileSync(outp||('/output/'+(name.endsWith('.in')?name.slice(0,-3)+'.out':name+'.out')),out.subarray(0,o));
