// 园景木柱。
function woodPost(x,z,h=2.74,r=.105,paint=timber,cap=woodTop,foot=stone){
 cyl(x,h/2+.12,z,r,h,paint);
 cyl(x,.33,z,r*1.65,.4,foot);cyl(x,.56,z,r*1.42,.09,slate);
 cyl(x,.322,z,r*1.92,.086,foot);
 cyl(x,h,z,r*1.55,.21,cap);
 forbidRound(x,z,r*1.65,.53);
 forbidRound(x,z,r*1.92,.365);
 forbidRound(x,z,r,h+.12);
 forbidRound(x,z,r*1.55,h+.105,h-.105)
}
