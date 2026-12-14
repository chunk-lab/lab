import * as T from 'three';
// ハンドル中央を原点にし、右手の握りに固定。大きさは身長1の衣装に合わせてある。
export function microphone(hand,mount){
  const mic=new T.Group();
  const black=new T.MeshStandardMaterial({color:0x201932,roughness:.34,metalness:.36});
  const gold=new T.MeshStandardMaterial({color:0xffc352,metalness:.48,roughness:.29,emissive:0x482006});
  const glow=new T.MeshBasicMaterial({color:0xff56ab});
  function part(geo,mat,y){
    const mesh=new T.Mesh(geo,mat);mesh.position.y=y;mic.add(mesh);return mesh;
  }
  function band(r,h,y,mat){return part(new T.CylinderGeometry(r,r,h,14),mat,y);}
  part(new T.CylinderGeometry(.0168,.012,.157,16),black,.001);
  band(.014,.009,-.073,gold);band(.017,.008,.05,glow);band(.018,.006,.059,gold);
  band(.02,.018,.072,black);band(.023,.005,.081,gold);
  const grille=part(new T.SphereGeometry(.034,18,13),new T.MeshStandardMaterial({color:0x30293f,metalness:.28,roughness:.59}),.107);
  grille.scale.y=1.14;
  const net=part(new T.SphereGeometry(.0343,16,13),new T.MeshBasicMaterial({color:0xa4a1bc,wireframe:true,transparent:true,opacity:.32}),.107);
  net.scale.y=1.14;
  band(.0348,.004,.106,gold);
  const star=new T.Shape();
  for(let i=0;i<10;i++){
    const a=i*Math.PI/5,r=i%2?.007:.015;
    star[i?'lineTo':'moveTo'](r*Math.sin(a),r*Math.cos(a));
  }
  star.closePath();
  const charm=part(new T.ExtrudeGeometry(star,{depth:.003,bevelEnabled:false}),gold,.064);
  charm.position.z=.02;
  mic.position.fromArray(mount.p);mic.quaternion.fromArray(mount.q);
  hand.add(mic);return mic;
}
