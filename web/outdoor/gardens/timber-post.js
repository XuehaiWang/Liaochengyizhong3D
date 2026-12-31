// 园景木柱。
function woodPost(x,z,h=2.74,r=.105){
 cyl(x,h/2+.12,z,r,h,timber);
 cyl(x,.33,z,r*1.65,.4,stone);cyl(x,.56,z,r*1.42,.09,slate);
 cyl(x,.322,z,r*1.92,.086,stone);
 cyl(x,h,z,r*1.55,.21,woodTop);forbid(x,z,r*2,r*2)
}
