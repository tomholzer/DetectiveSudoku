import {generate} from './core.js';
self.onmessage=({data})=>{try{self.postMessage({game:generate(...data)});}catch(e){self.postMessage({error:e.message});}};
