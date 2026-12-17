export const cellarLight = `
 if(P.y<-.23 && P.x>10.23 && P.x<15.48 && P.z>7.1 && P.z<16.9){
    vec3 bulb=vec3(11.805,-.875,10.338)-P;
    vec3 light=vec3(12.51,.1,9.55)-P;
    float r=length(light.xz);
    float shaft=(1.-smoothstep(.57,1.39,r))*(.095+.58*max(0.,dot(n,normalize(light))));
    float lamps=(.116+.611*max(0.,dot(n,normalize(bulb))))/(.279+dot(bulb,bulb));
    vec3 lighting=vec3(.296,.25,.223)+vec3(.123,.145,.211)*smoothstep(10.77,12.93,P.z)+vec3(.486,.488,.875)*shaft+vec3(1.06,.694,.325)*lamps;
    // The purple cast glass kicks light towards the back of the vault.
    // Each row widens with distance. A clear white gap marks the ladder.
    float beam=min(7.2,P.z-9.55);
    if(beam>1.){
       vec2 lattice=vec2((P.x-12.51-.028*beam)/(.106+.052*beam),(P.y+.126+beam*.291)/(.106+.018*beam));
       vec2 ctr=floor(lattice+.5);
       float gap=1.-smoothstep(.29,.8,length(ctr-vec2(3.,3.)));
       vec2 cell=abs(lattice-ctr);
       float weight=1.-smoothstep(.186,.552,max(cell.x,cell.y));
       vec2 fade=smoothstep(vec2(5.9,4.8),vec2(7.2,6.),abs(ctr));
       float proj=(1.-fade.x)*(1.-fade.y)*smoothstep(1.22,3.26,beam)*(.226+.77*weight);
       lighting+=mix(vec3(.374,.343,.773),vec3(.956,.931,.877),gap)*proj*(.56+.552*max(n.y,-n.z));
    }
    float h=P.y+2.68;
    if(h<.126){
      float door=length((P.xz-vec2(15.274,13.798))*vec2(.937,1.69));
      float dust=texture2D(grain,P.xz*1.31).g;
      // Distance to the rounded path behind the bins. There is more
      // powder by the torn sack than in the worn centre of the run.
      vec2 path=vec2(abs(P.x-13.314)-1.374,P.z-15.93);
      float trail=abs(length(max(vec2(0.),path))+min(max(path.x,path.y),0.)-.241);
      trail+=smoothstep(.0,.32,(P.x>13.?13.883:12.216)-P.z);
      if(h<.00012 && n.y>.7) {
        vec3 scuff=texture2D(grain,P.xz*.722).rgb;
        float spread=.041+.168*scuff.r*scuff.r+.071*sin(3.78*P.z+3.231*P.x);
        float flour=(1.-smoothstep(.001,.114+spread,trail+.051*(dust-.5)+.051*detail))*(.218+.481*scuff.b);
        float torn=length((P.xz-vec2(11.877,15.582))*vec2(1.61,1.));
        flour+=.592*(1.-smoothstep(.097,.432,torn+.07*detail));
        float drag=(1.-smoothstep(.001,.009,abs(P.x-11.816+.079*sin(7.*P.z))))*(1.-smoothstep(.3,.718,torn));
        float leather=1.-smoothstep(.041,.057,length((P.xz-vec2(11.978,15.65))*vec2(.978,.413)));
        float tread=leather*step(.18,cos(447.*P.z+abs(P.x-11.978)*183.));
        float patina=clamp(flour*(.71+.221*dust+.131*fine),0.,.85);
        albedo=mix(albedo,vec3(.619,.534,.455),patina);
        albedo*=1.-.181*tread-.147*drag-.166*(1.-smoothstep(.0,.026,trail));
        albedo*=1.-(1.-smoothstep(.064,.872,door))*(.247+.448*dust);
      }
      if(abs(P.x-11.618)<.0016)albedo*=.37+.63*smoothstep(.008,.04,abs(h-.048)+.009*detail);
      if(abs(P.z-9.746)<.32&&P.x<11.757){
        float z=fract((P.z-9.746)/.061+.5);
        float slat=smoothstep(.073,.217,abs(z-.5));
        float fire=exp(-max(0.,11.736-P.x)*4.3);
        lighting=vec3(.243,.251,.288)+vec3(.783,.424,.22)*fire*(.113+slat);
      }
    }
    col=albedo*lighting*(.877+.31*detail+.27*g.g);
    #ifdef COAL
      vec3 flare=reflect(dir,n);
      float thinFilm=dot(-dir,n)*19.+.99*detail+14.*P.z;
      float glint=pow(max(.0,dot(flare,normalize(light))),7.);
      vec3 spectrum=.54+.46*cos(vec3(.71,2.16,4.401)+thinFilm);
      float rich=1.-smoothstep(.012,.023,length(P.xz-vec2(14.727,13.841)));
      col+=vec3(.096,.11,.156)*pow(max(.0,flare.y),6.)+.24*glint+spectrum*(.006+.146*rich)*(.793+.551*detail);
    #endif
 }
`;
