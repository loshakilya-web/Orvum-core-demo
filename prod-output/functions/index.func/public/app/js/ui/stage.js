/**
 * Typed boundary around the existing website globe (Direction A `stage.js`, vendored unchanged apart from the
 * documented mood/pause additions). The globe is presentation only: it receives states and impacts, never data.
 * Anything that cannot render WebGL gets the still image and the same API as no-ops.
 */
                                                       

                            
                              
                               
                               
                                                                               
                             
                                                                                                                      
                                                               
                                                                                                         
                                       
                      
                                                                                                                      
                             
 

/** What the vendored stage script exposes on its host object. Only these members are used. */
                                
                                                                                                                                                            
                                                                                                                                                  
 

export function coreStage(host                                  )            {
  const ok = !!host && host.ok === true;
  return {
    available: ok,
    mood: (m) => { if (ok) host?.mood?.(m); },
    pause: (p) => { if (ok) host?.pause?.(p); },
    setShift: (px) => { if (ok) host?.setShift?.(px); },
    setFrame: (band) => { if (ok) host?.setFrame?.(band ? band.top : Number.NaN, band ? band.bottom : Number.NaN); },
    impact: (dx, dy) => { if (ok) host?.impact?.(dx, dy); },
    skipArrival: () => { if (ok) host?.skip?.(); },
    arrive: (from) => { if (ok) host?.arrive?.(from); },
  };
}
