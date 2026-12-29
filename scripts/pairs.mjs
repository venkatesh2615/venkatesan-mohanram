import sharp from 'sharp'
for (const id of ['echo','alloy','orbit']) {
 const shot=async (type,height)=>sharp('public/previews/'+id+'-'+type+'.webp').resize({height}).png().toBuffer()
 await sharp({create:{width:1904,height:920,channels:3,background:'#303032'}}).composite([{input:await shot('desktop',900),left:10,top:10},{input:await shot('mobile',900),left:1478,top:10}]).jpeg({quality:93,chromaSubsampling:'4:4:4'}).toFile('public/previews/'+id+'.jpg')
}
