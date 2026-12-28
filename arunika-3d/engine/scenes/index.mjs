// Prepare before swapping. Late completions are disposed and never replace newer scenes.
export function scenes(){
 let live=null,revision=0
 return {
  get active(){return live},
  async switch(factory){
   const id=++revision,staged=await factory()
   if(id!==revision){staged.dispose?.();return false}
   const previous=live
   try{await staged.enter?.()}catch(e){staged.dispose?.();throw e}
   if(id!==revision){staged.dispose?.();return false}
   live=staged;previous?.dispose?.();return true
  },
  step(dt,input){live?.step?.(dt,input)},
  dispose(){revision++;live?.dispose?.();live=null}
 }
}
