var e=Object.create,t=Object.defineProperty,n=Object.getOwnPropertyDescriptor,r=Object.getOwnPropertyNames,i=Object.getPrototypeOf,a=Object.prototype.hasOwnProperty,o=(e,t)=>()=>(t||(e((t={exports:{}}).exports,t,t.exports),e=null),t.exports),s=(e,i,o,s)=>{if(i&&typeof i==`object`||typeof i==`function`)for(let c of r(i))!a.call(e,c)&&c!==o&&(s=n(i,c),t(e,c,{get:s&&s.get&&!s.configurable?s.get:()=>i[c],enumerable:!s||s.enumerable}));return e},c=(n,r,o)=>(o=n==null?{}:e(i(n)),s(r||!n||!n.__esModule||!a.call(n,`default`)?t(o,`default`,{value:n,enumerable:!0}):o,n)),l=/* @__PURE__ */ (e=>typeof require<`u`?require:typeof Proxy<`u`?new Proxy(e,{get:(e,t)=>(typeof require<`u`?require:e)[t]}):e)(function(e){if(typeof require<`u`)return require.apply(this,arguments);throw Error('Calling `require` for "'+e+"\" in an environment that doesn't expose the `require` function. See https://rolldown.rs/in-depth/bundling-cjs#require-external-modules for more details.")}),u=class e{static read_bytes(t,n){let r=new e;return r.buf=t.getUint32(n,!0),r.buf_len=t.getUint32(n+4,!0),r}static read_bytes_array(t,n,r){let i=[];for(let a=0;a<r;a++)i.push(e.read_bytes(t,n+8*a));return i}},d=class e{static read_bytes(t,n){let r=new e;return r.buf=t.getUint32(n,!0),r.buf_len=t.getUint32(n+4,!0),r}static read_bytes_array(t,n,r){let i=[];for(let a=0;a<r;a++)i.push(e.read_bytes(t,n+8*a));return i}},f=class{head_length(){return 24}name_length(){return this.dir_name.byteLength}write_head_bytes(e,t){e.setBigUint64(t,this.d_next,!0),e.setBigUint64(t+8,this.d_ino,!0),e.setUint32(t+16,this.dir_name.length,!0),e.setUint8(t+20,this.d_type)}write_name_bytes(e,t,n){e.set(this.dir_name.slice(0,Math.min(this.dir_name.byteLength,n)),t)}constructor(e,t,n,r){let i=new TextEncoder().encode(n);this.d_next=e,this.d_ino=t,this.d_namlen=i.byteLength,this.d_type=r,this.dir_name=i}},p=class{write_bytes(e,t){e.setUint8(t,this.fs_filetype),e.setUint16(t+2,this.fs_flags,!0),e.setBigUint64(t+8,this.fs_rights_base,!0),e.setBigUint64(t+16,this.fs_rights_inherited,!0)}constructor(e,t){this.fs_rights_base=0n,this.fs_rights_inherited=0n,this.fs_filetype=e,this.fs_flags=t}},m=class{write_bytes(e,t){e.setBigUint64(t,this.dev,!0),e.setBigUint64(t+8,this.ino,!0),e.setUint8(t+16,this.filetype),e.setBigUint64(t+24,this.nlink,!0),e.setBigUint64(t+32,this.size,!0),e.setBigUint64(t+38,this.atim,!0),e.setBigUint64(t+46,this.mtim,!0),e.setBigUint64(t+52,this.ctim,!0)}constructor(e,t,n){this.dev=0n,this.nlink=0n,this.atim=0n,this.mtim=0n,this.ctim=0n,this.ino=e,this.filetype=t,this.size=n}},h=class e{static read_bytes(t,n){return new e(t.getBigUint64(n,!0),t.getUint8(n+8),t.getUint32(n+16,!0),t.getBigUint64(n+24,!0),t.getUint16(n+36,!0))}constructor(e,t,n,r,i){this.userdata=e,this.eventtype=t,this.clockid=n,this.timeout=r,this.flags=i}},g=class{write_bytes(e,t){e.setBigUint64(t,this.userdata,!0),e.setUint16(t+8,this.error,!0),e.setUint8(t+10,this.eventtype)}constructor(e,t,n){this.userdata=e,this.error=t,this.eventtype=n}},_=class{write_bytes(e,t){e.setUint32(t,this.pr_name.byteLength,!0)}constructor(e){this.pr_name=new TextEncoder().encode(e)}},ee=class e{static dir(t){let n=new e;return n.tag=0,n.inner=new _(t),n}write_bytes(e,t){e.setUint32(t,this.tag,!0),this.inner.write_bytes(e,t+4)}};function te(e,t){return e?console.log.bind(console,`%c%s`,`color: #265BA0`,t):()=>{}}const v=new class{enable(e){this.log=te(e===void 0||e,this.prefix)}get enabled(){return this.isEnabled}constructor(e){this.isEnabled=e,this.prefix=`wasi:`,this.enable(e)}}(!1);var y=class extends Error{constructor(e){super(`exit with exit code `+e),this.code=e}};let ne=class{start(e){this.inst=e;try{return e.exports._start(),0}catch(e){if(e instanceof y)return e.code;throw e}}initialize(e){this.inst=e,e.exports._initialize&&e.exports._initialize()}constructor(e,t,n,r={}){this.args=[],this.env=[],this.fds=[],v.enable(r.debug),this.args=e,this.env=t,this.fds=n;let i=this;this.wasiImport={args_sizes_get(e,t){let n=new DataView(i.inst.exports.memory.buffer);n.setUint32(e,i.args.length,!0);let r=0;for(let e of i.args)r+=e.length+1;return n.setUint32(t,r,!0),v.log(n.getUint32(e,!0),n.getUint32(t,!0)),0},args_get(e,t){let n=new DataView(i.inst.exports.memory.buffer),r=new Uint8Array(i.inst.exports.memory.buffer),a=t;for(let a=0;a<i.args.length;a++){n.setUint32(e,t,!0),e+=4;let o=new TextEncoder().encode(i.args[a]);r.set(o,t),n.setUint8(t+o.length,0),t+=o.length+1}return v.enabled&&v.log(new TextDecoder(`utf-8`).decode(r.slice(a,t))),0},environ_sizes_get(e,t){let n=new DataView(i.inst.exports.memory.buffer);n.setUint32(e,i.env.length,!0);let r=0;for(let e of i.env)r+=new TextEncoder().encode(e).length+1;return n.setUint32(t,r,!0),v.log(n.getUint32(e,!0),n.getUint32(t,!0)),0},environ_get(e,t){let n=new DataView(i.inst.exports.memory.buffer),r=new Uint8Array(i.inst.exports.memory.buffer),a=t;for(let a=0;a<i.env.length;a++){n.setUint32(e,t,!0),e+=4;let o=new TextEncoder().encode(i.env[a]);r.set(o,t),n.setUint8(t+o.length,0),t+=o.length+1}return v.enabled&&v.log(new TextDecoder(`utf-8`).decode(r.slice(a,t))),0},clock_res_get(e,t){let n;switch(e){case 1:n=5000n;break;case 0:n=1000000n;break;default:return 52}return new DataView(i.inst.exports.memory.buffer).setBigUint64(t,n,!0),0},clock_time_get(e,t,n){let r=new DataView(i.inst.exports.memory.buffer);if(e===0)r.setBigUint64(n,BigInt((/* @__PURE__ */ new Date()).getTime())*1000000n,!0);else if(e==1){let e;try{e=BigInt(Math.round(performance.now()*1e6))}catch{e=0n}r.setBigUint64(n,e,!0)}else r.setBigUint64(n,0n,!0);return 0},fd_advise(e,t,n,r){return i.fds[e]==null?8:0},fd_allocate(e,t,n){return i.fds[e]==null?8:i.fds[e].fd_allocate(t,n)},fd_close(e){if(i.fds[e]!=null){let t=i.fds[e].fd_close();return i.fds[e]=void 0,t}return 8},fd_datasync(e){return i.fds[e]==null?8:i.fds[e].fd_sync()},fd_fdstat_get(e,t){if(i.fds[e]!=null){let{ret:n,fdstat:r}=i.fds[e].fd_fdstat_get();return r?.write_bytes(new DataView(i.inst.exports.memory.buffer),t),n}return 8},fd_fdstat_set_flags(e,t){return i.fds[e]==null?8:i.fds[e].fd_fdstat_set_flags(t)},fd_fdstat_set_rights(e,t,n){return i.fds[e]==null?8:i.fds[e].fd_fdstat_set_rights(t,n)},fd_filestat_get(e,t){if(i.fds[e]!=null){let{ret:n,filestat:r}=i.fds[e].fd_filestat_get();return r?.write_bytes(new DataView(i.inst.exports.memory.buffer),t),n}return 8},fd_filestat_set_size(e,t){return i.fds[e]==null?8:i.fds[e].fd_filestat_set_size(t)},fd_filestat_set_times(e,t,n,r){return i.fds[e]==null?8:i.fds[e].fd_filestat_set_times(t,n,r)},fd_pread(e,t,n,r,a){let o=new DataView(i.inst.exports.memory.buffer),s=new Uint8Array(i.inst.exports.memory.buffer);if(i.fds[e]!=null){let c=u.read_bytes_array(o,t,n),l=0;for(let t of c){let{ret:n,data:c}=i.fds[e].fd_pread(t.buf_len,r);if(n!=0)return o.setUint32(a,l,!0),n;if(s.set(c,t.buf),l+=c.length,r+=BigInt(c.length),c.length!=t.buf_len)break}return o.setUint32(a,l,!0),0}return 8},fd_prestat_get(e,t){let n=new DataView(i.inst.exports.memory.buffer);if(i.fds[e]!=null){let{ret:r,prestat:a}=i.fds[e].fd_prestat_get();return a?.write_bytes(n,t),r}return 8},fd_prestat_dir_name(e,t,n){if(i.fds[e]!=null){let{ret:r,prestat:a}=i.fds[e].fd_prestat_get();if(a==null)return r;let o=a.inner.pr_name;return new Uint8Array(i.inst.exports.memory.buffer).set(o.slice(0,n),t),o.byteLength>n?37:0}return 8},fd_pwrite(e,t,n,r,a){let o=new DataView(i.inst.exports.memory.buffer),s=new Uint8Array(i.inst.exports.memory.buffer);if(i.fds[e]!=null){let c=d.read_bytes_array(o,t,n),l=0;for(let t of c){let n=s.slice(t.buf,t.buf+t.buf_len),{ret:c,nwritten:u}=i.fds[e].fd_pwrite(n,r);if(c!=0)return o.setUint32(a,l,!0),c;if(l+=u,r+=BigInt(u),u!=n.byteLength)break}return o.setUint32(a,l,!0),0}return 8},fd_read(e,t,n,r){let a=new DataView(i.inst.exports.memory.buffer),o=new Uint8Array(i.inst.exports.memory.buffer);if(i.fds[e]!=null){let s=u.read_bytes_array(a,t,n),c=0;for(let t of s){let{ret:n,data:s}=i.fds[e].fd_read(t.buf_len);if(n!=0)return a.setUint32(r,c,!0),n;if(o.set(s,t.buf),c+=s.length,s.length!=t.buf_len)break}return a.setUint32(r,c,!0),0}return 8},fd_readdir(e,t,n,r,a){let o=new DataView(i.inst.exports.memory.buffer),s=new Uint8Array(i.inst.exports.memory.buffer);if(i.fds[e]!=null){let c=0;for(;;){let{ret:l,dirent:u}=i.fds[e].fd_readdir_single(r);if(l!=0)return o.setUint32(a,c,!0),l;if(u==null)break;if(n-c<u.head_length()){c=n;break}let d=new ArrayBuffer(u.head_length());if(u.write_head_bytes(new DataView(d),0),s.set(new Uint8Array(d).slice(0,Math.min(d.byteLength,n-c)),t),t+=u.head_length(),c+=u.head_length(),n-c<u.name_length()){c=n;break}u.write_name_bytes(s,t,n-c),t+=u.name_length(),c+=u.name_length(),r=u.d_next}return o.setUint32(a,c,!0),0}return 8},fd_renumber(e,t){if(i.fds[e]!=null&&i.fds[t]!=null){let n=i.fds[t].fd_close();return n==0?(i.fds[t]=i.fds[e],i.fds[e]=void 0,0):n}return 8},fd_seek(e,t,n,r){let a=new DataView(i.inst.exports.memory.buffer);if(i.fds[e]!=null){let{ret:o,offset:s}=i.fds[e].fd_seek(t,n);return a.setBigInt64(r,s,!0),o}return 8},fd_sync(e){return i.fds[e]==null?8:i.fds[e].fd_sync()},fd_tell(e,t){let n=new DataView(i.inst.exports.memory.buffer);if(i.fds[e]!=null){let{ret:r,offset:a}=i.fds[e].fd_tell();return n.setBigUint64(t,a,!0),r}return 8},fd_write(e,t,n,r){let a=new DataView(i.inst.exports.memory.buffer),o=new Uint8Array(i.inst.exports.memory.buffer);if(i.fds[e]!=null){let s=d.read_bytes_array(a,t,n),c=0;for(let t of s){let n=o.slice(t.buf,t.buf+t.buf_len),{ret:s,nwritten:l}=i.fds[e].fd_write(n);if(s!=0)return a.setUint32(r,c,!0),s;if(c+=l,l!=n.byteLength)break}return a.setUint32(r,c,!0),0}return 8},path_create_directory(e,t,n){let r=new Uint8Array(i.inst.exports.memory.buffer);if(i.fds[e]!=null){let a=new TextDecoder(`utf-8`).decode(r.slice(t,t+n));return i.fds[e].path_create_directory(a)}return 8},path_filestat_get(e,t,n,r,a){let o=new DataView(i.inst.exports.memory.buffer),s=new Uint8Array(i.inst.exports.memory.buffer);if(i.fds[e]!=null){let c=new TextDecoder(`utf-8`).decode(s.slice(n,n+r)),{ret:l,filestat:u}=i.fds[e].path_filestat_get(t,c);return u?.write_bytes(o,a),l}return 8},path_filestat_set_times(e,t,n,r,a,o,s){let c=new Uint8Array(i.inst.exports.memory.buffer);if(i.fds[e]!=null){let l=new TextDecoder(`utf-8`).decode(c.slice(n,n+r));return i.fds[e].path_filestat_set_times(t,l,a,o,s)}return 8},path_link(e,t,n,r,a,o,s){let c=new Uint8Array(i.inst.exports.memory.buffer);if(i.fds[e]!=null&&i.fds[a]!=null){let l=new TextDecoder(`utf-8`).decode(c.slice(n,n+r)),u=new TextDecoder(`utf-8`).decode(c.slice(o,o+s)),{ret:d,inode_obj:f}=i.fds[e].path_lookup(l,t);return f==null?d:i.fds[a].path_link(u,f,!1)}return 8},path_open(e,t,n,r,a,o,s,c,l){let u=new DataView(i.inst.exports.memory.buffer),d=new Uint8Array(i.inst.exports.memory.buffer);if(i.fds[e]!=null){let f=new TextDecoder(`utf-8`).decode(d.slice(n,n+r));v.log(f);let{ret:p,fd_obj:m}=i.fds[e].path_open(t,f,a,o,s,c);if(p!=0)return p;i.fds.push(m);let h=i.fds.length-1;return u.setUint32(l,h,!0),0}return 8},path_readlink(e,t,n,r,a,o){let s=new DataView(i.inst.exports.memory.buffer),c=new Uint8Array(i.inst.exports.memory.buffer);if(i.fds[e]!=null){let l=new TextDecoder(`utf-8`).decode(c.slice(t,t+n));v.log(l);let{ret:u,data:d}=i.fds[e].path_readlink(l);if(d!=null){let e=new TextEncoder().encode(d);if(e.length>a)return s.setUint32(o,0,!0),8;c.set(e,r),s.setUint32(o,e.length,!0)}return u}return 8},path_remove_directory(e,t,n){let r=new Uint8Array(i.inst.exports.memory.buffer);if(i.fds[e]!=null){let a=new TextDecoder(`utf-8`).decode(r.slice(t,t+n));return i.fds[e].path_remove_directory(a)}return 8},path_rename(e,t,n,r,a,o){let s=new Uint8Array(i.inst.exports.memory.buffer);if(i.fds[e]!=null&&i.fds[r]!=null){let c=new TextDecoder(`utf-8`).decode(s.slice(t,t+n)),l=new TextDecoder(`utf-8`).decode(s.slice(a,a+o)),{ret:u,inode_obj:d}=i.fds[e].path_unlink(c);if(d==null)return u;if((u=i.fds[r].path_link(l,d,!0))!=0&&i.fds[e].path_link(c,d,!0)!=0)throw`path_link should always return success when relinking an inode back to the original place`;return u}return 8},path_symlink(e,t,n,r,a){let o=new Uint8Array(i.inst.exports.memory.buffer);return i.fds[n]==null?8:(new TextDecoder(`utf-8`).decode(o.slice(e,e+t)),new TextDecoder(`utf-8`).decode(o.slice(r,r+a)),58)},path_unlink_file(e,t,n){let r=new Uint8Array(i.inst.exports.memory.buffer);if(i.fds[e]!=null){let a=new TextDecoder(`utf-8`).decode(r.slice(t,t+n));return i.fds[e].path_unlink_file(a)}return 8},poll_oneoff(e,t,n){if(n===0)return 28;if(n>1)return v.log(`poll_oneoff: only a single subscription is supported`),58;let r=new DataView(i.inst.exports.memory.buffer),a=h.read_bytes(r,e),o=a.eventtype,s=a.clockid,c=a.timeout,l;if(o!==0)return v.log(`poll_oneoff: only clock subscriptions are supported`),58;if(s===1)l=()=>BigInt(Math.round(performance.now()*1e6));else if(s===0)l=()=>BigInt((/* @__PURE__ */ new Date()).getTime())*1000000n;else return 28;let u=a.flags&1?c:l()+c;for(;u>l(););return new g(a.userdata,0,o).write_bytes(r,t),0},proc_exit(e){throw new y(e)},proc_raise(e){throw`raised signal `+e},sched_yield(){},random_get(e,t){let n=new Uint8Array(i.inst.exports.memory.buffer).subarray(e,e+t);if(`crypto`in globalThis&&(typeof SharedArrayBuffer>`u`||!(i.inst.exports.memory.buffer instanceof SharedArrayBuffer)))for(let e=0;e<t;e+=65536)crypto.getRandomValues(n.subarray(e,e+65536));else for(let e=0;e<t;e++)n[e]=Math.random()*256|0},sock_recv(e,t,n){throw`sockets not supported`},sock_send(e,t,n){throw`sockets not supported`},sock_shutdown(e,t){throw`sockets not supported`},sock_accept(e,t){throw`sockets not supported`}}}};var b=class{fd_allocate(e,t){return 58}fd_close(){return 0}fd_fdstat_get(){return{ret:58,fdstat:null}}fd_fdstat_set_flags(e){return 58}fd_fdstat_set_rights(e,t){return 58}fd_filestat_get(){return{ret:58,filestat:null}}fd_filestat_set_size(e){return 58}fd_filestat_set_times(e,t,n){return 58}fd_pread(e,t){return{ret:58,data:/* @__PURE__ */ new Uint8Array}}fd_prestat_get(){return{ret:58,prestat:null}}fd_pwrite(e,t){return{ret:58,nwritten:0}}fd_read(e){return{ret:58,data:/* @__PURE__ */ new Uint8Array}}fd_readdir_single(e){return{ret:58,dirent:null}}fd_seek(e,t){return{ret:58,offset:0n}}fd_sync(){return 0}fd_tell(){return{ret:58,offset:0n}}fd_write(e){return{ret:58,nwritten:0}}path_create_directory(e){return 58}path_filestat_get(e,t){return{ret:58,filestat:null}}path_filestat_set_times(e,t,n,r,i){return 58}path_link(e,t,n){return 58}path_unlink(e){return{ret:58,inode_obj:null}}path_lookup(e,t){return{ret:58,inode_obj:null}}path_open(e,t,n,r,i,a){return{ret:54,fd_obj:null}}path_readlink(e){return{ret:58,data:null}}path_remove_directory(e){return 58}path_rename(e,t,n){return 58}path_unlink_file(e){return 58}},x=class e{static issue_ino(){return e.next_ino++}static root_ino(){return 0n}constructor(){this.ino=e.issue_ino()}};x.next_ino=1n;var S=class extends b{fd_allocate(e,t){if(!(this.file.size>e+t)){let n=new Uint8Array(Number(e+t));n.set(this.file.data,0),this.file.data=n}return 0}fd_fdstat_get(){return{ret:0,fdstat:new p(4,0)}}fd_filestat_set_size(e){if(this.file.size>e)this.file.data=new Uint8Array(this.file.data.buffer.slice(0,Number(e)));else{let t=new Uint8Array(Number(e));t.set(this.file.data,0),this.file.data=t}return 0}fd_read(e){let t=this.file.data.slice(Number(this.file_pos),Number(this.file_pos+BigInt(e)));return this.file_pos+=BigInt(t.length),{ret:0,data:t}}fd_pread(e,t){return{ret:0,data:this.file.data.slice(Number(t),Number(t+BigInt(e)))}}fd_seek(e,t){let n;switch(t){case 0:n=e;break;case 1:n=this.file_pos+e;break;case 2:n=BigInt(this.file.data.byteLength)+e;break;default:return{ret:28,offset:0n}}return n<0?{ret:28,offset:0n}:(this.file_pos=n,{ret:0,offset:this.file_pos})}fd_tell(){return{ret:0,offset:this.file_pos}}fd_write(e){if(this.file.readonly)return{ret:8,nwritten:0};if(this.file_pos+BigInt(e.byteLength)>this.file.size){let t=this.file.data;this.file.data=new Uint8Array(Number(this.file_pos+BigInt(e.byteLength))),this.file.data.set(t)}return this.file.data.set(e,Number(this.file_pos)),this.file_pos+=BigInt(e.byteLength),{ret:0,nwritten:e.byteLength}}fd_pwrite(e,t){if(this.file.readonly)return{ret:8,nwritten:0};if(t+BigInt(e.byteLength)>this.file.size){let n=this.file.data;this.file.data=new Uint8Array(Number(t+BigInt(e.byteLength))),this.file.data.set(n)}return this.file.data.set(e,Number(t)),{ret:0,nwritten:e.byteLength}}fd_filestat_get(){return{ret:0,filestat:this.file.stat()}}constructor(e){super(),this.file_pos=0n,this.file=e}},C=class extends b{fd_seek(e,t){return{ret:8,offset:0n}}fd_tell(){return{ret:8,offset:0n}}fd_allocate(e,t){return 8}fd_fdstat_get(){return{ret:0,fdstat:new p(3,0)}}fd_readdir_single(e){if(v.enabled&&(v.log(`readdir_single`,e),v.log(e,this.dir.contents.keys())),e==0n)return{ret:0,dirent:new f(1n,this.dir.ino,`.`,3)};if(e==1n)return{ret:0,dirent:new f(2n,this.dir.parent_ino(),`..`,3)};if(e>=BigInt(this.dir.contents.size)+2n)return{ret:0,dirent:null};let[t,n]=Array.from(this.dir.contents.entries())[Number(e-2n)];return{ret:0,dirent:new f(e+1n,n.ino,t,n.stat().filetype)}}path_filestat_get(e,t){let{ret:n,path:r}=T.from(t);if(r==null)return{ret:n,filestat:null};let{ret:i,entry:a}=this.dir.get_entry_for_path(r);return a==null?{ret:i,filestat:null}:{ret:0,filestat:a.stat()}}path_lookup(e,t){let{ret:n,path:r}=T.from(e);if(r==null)return{ret:n,inode_obj:null};let{ret:i,entry:a}=this.dir.get_entry_for_path(r);return a==null?{ret:i,inode_obj:null}:{ret:0,inode_obj:a}}path_open(e,t,n,r,i,a){let{ret:o,path:s}=T.from(t);if(s==null)return{ret:o,fd_obj:null};let{ret:c,entry:l}=this.dir.get_entry_for_path(s);if(l==null){if(c!=44)return{ret:c,fd_obj:null};if((n&1)==1){let{ret:e,entry:r}=this.dir.create_entry_for_path(t,(n&2)==2);if(r==null)return{ret:e,fd_obj:null};l=r}else return{ret:44,fd_obj:null}}else if((n&4)==4)return{ret:20,fd_obj:null};return(n&2)==2&&l.stat().filetype!==3?{ret:54,fd_obj:null}:l.path_open(n,r,a)}path_create_directory(e){return this.path_open(0,e,3,0n,0n,0).ret}path_link(e,t,n){let{ret:r,path:i}=T.from(e);if(i==null)return r;if(i.is_dir)return 44;let{ret:a,parent_entry:o,filename:s,entry:c}=this.dir.get_parent_dir_and_entry_for_path(i,!0);if(o==null||s==null)return a;if(c!=null){let e=t.stat().filetype==3,r=c.stat().filetype==3;if(e&&r){if(n&&c instanceof E){if(c.contents.size!=0)return 55}else return 20}else if(e&&!r)return 54;else if(!e&&r)return 31;else if(t.stat().filetype!=4||c.stat().filetype!=4)return 20}return!n&&t.stat().filetype==3?63:(o.contents.set(s,t),0)}path_unlink(e){let{ret:t,path:n}=T.from(e);if(n==null)return{ret:t,inode_obj:null};let{ret:r,parent_entry:i,filename:a,entry:o}=this.dir.get_parent_dir_and_entry_for_path(n,!0);return i==null||a==null?{ret:r,inode_obj:null}:o==null?{ret:44,inode_obj:null}:(i.contents.delete(a),{ret:0,inode_obj:o})}path_unlink_file(e){let{ret:t,path:n}=T.from(e);if(n==null)return t;let{ret:r,parent_entry:i,filename:a,entry:o}=this.dir.get_parent_dir_and_entry_for_path(n,!1);return i==null||a==null||o==null?r:o.stat().filetype===3?31:(i.contents.delete(a),0)}path_remove_directory(e){let{ret:t,path:n}=T.from(e);if(n==null)return t;let{ret:r,parent_entry:i,filename:a,entry:o}=this.dir.get_parent_dir_and_entry_for_path(n,!1);return i==null||a==null||o==null?r:!(o instanceof E)||o.stat().filetype!==3?54:o.contents.size===0?i.contents.delete(a)?0:44:55}fd_filestat_get(){return{ret:0,filestat:this.dir.stat()}}fd_filestat_set_size(e){return 8}fd_read(e){return{ret:8,data:/* @__PURE__ */ new Uint8Array}}fd_pread(e,t){return{ret:8,data:/* @__PURE__ */ new Uint8Array}}fd_write(e){return{ret:8,nwritten:0}}fd_pwrite(e,t){return{ret:8,nwritten:0}}constructor(e){super(),this.dir=e}},re=class extends C{fd_prestat_get(){return{ret:0,prestat:ee.dir(this.prestat_name)}}constructor(e,t){super(new E(t)),this.prestat_name=e}},w=class extends x{path_open(e,t,n){if(this.readonly&&(t&BigInt(64))==BigInt(64))return{ret:63,fd_obj:null};if((e&8)==8){if(this.readonly)return{ret:63,fd_obj:null};this.data=new Uint8Array([])}let r=new S(this);return n&1&&r.fd_seek(0n,2),{ret:0,fd_obj:r}}get size(){return BigInt(this.data.byteLength)}stat(){return new m(this.ino,4,this.size)}constructor(e,t){super(),this.data=new Uint8Array(e),this.readonly=!!t?.readonly}};let T=class e{static from(t){let n=new e;if(n.is_dir=t.endsWith(`/`),t.startsWith(`/`))return{ret:76,path:null};if(t.includes(`\0`))return{ret:28,path:null};for(let e of t.split(`/`))if(e!==``&&e!==`.`){if(e===`..`){if(n.parts.pop()==null)return{ret:76,path:null}}else n.parts.push(e)}return{ret:0,path:n}}to_path_string(){let e=this.parts.join(`/`);return this.is_dir&&(e+=`/`),e}constructor(){this.parts=[],this.is_dir=!1}};var E=class e extends x{parent_ino(){return this.parent==null?x.root_ino():this.parent.ino}path_open(e,t,n){return{ret:0,fd_obj:new C(this)}}stat(){return new m(this.ino,3,0n)}get_entry_for_path(t){let n=this;for(let r of t.parts){if(!(n instanceof e))return{ret:54,entry:null};let t=n.contents.get(r);if(t!==void 0)n=t;else return v.log(r),{ret:44,entry:null}}return t.is_dir&&n.stat().filetype!=3?{ret:54,entry:null}:{ret:0,entry:n}}get_parent_dir_and_entry_for_path(t,n){let r=t.parts.pop();if(r===void 0)return{ret:28,parent_entry:null,filename:null,entry:null};let{ret:i,entry:a}=this.get_entry_for_path(t);if(a==null)return{ret:i,parent_entry:null,filename:null,entry:null};if(!(a instanceof e))return{ret:54,parent_entry:null,filename:null,entry:null};let o=a.contents.get(r);return o===void 0?n?{ret:0,parent_entry:a,filename:r,entry:null}:{ret:44,parent_entry:null,filename:null,entry:null}:t.is_dir&&o.stat().filetype!=3?{ret:54,parent_entry:null,filename:null,entry:null}:{ret:0,parent_entry:a,filename:r,entry:o}}create_entry_for_path(t,n){let{ret:r,path:i}=T.from(t);if(i==null)return{ret:r,entry:null};let{ret:a,parent_entry:o,filename:s,entry:c}=this.get_parent_dir_and_entry_for_path(i,!0),l;return o==null||s==null?{ret:a,entry:null}:c==null?(v.log(`create`,i),l=n?new e(/* @__PURE__ */ new Map):new w(/* @__PURE__ */ new ArrayBuffer(0)),o.contents.set(s,l),c=l,{ret:0,entry:c}):{ret:20,entry:null}}constructor(t){super(),this.parent=null,this.contents=t instanceof Array?new Map(t):t;for(let t of this.contents.values())t instanceof e&&(t.parent=this)}},ie=class e extends b{fd_filestat_get(){return{ret:0,filestat:new m(this.ino,2,BigInt(0))}}fd_fdstat_get(){let e=new p(2,0);return e.fs_rights_base=BigInt(64),{ret:0,fdstat:e}}fd_write(e){return this.write(e),{ret:0,nwritten:e.byteLength}}static lineBuffered(t){let n=new TextDecoder(`utf-8`,{fatal:!1}),r=``;return new e(e=>{r+=n.decode(e,{stream:!0});let i=r.split(`
`);for(let[e,n]of i.entries())e<i.length-1?t(n):r=n})}constructor(e){super(),this.ino=x.issue_ino(),this.write=e}};function ae(e){let t=[],n=``;for(let r of e.split(`
`)){let e=r.indexOf(``);if(e<0)n+=r+`
`;else{e>0&&(n+=r.slice(0,e));try{t.push(JSON.parse(r.slice(e+1)))}catch{t.push({bad:r.slice(e+1)})}}}return{stdout:n.replace(/\n$/,``),recs:t}}const D=e=>e??[],O=e=>JSON.stringify(e);function k(e,t,n){if(n===`float`){if(Array.isArray(t))return Array.isArray(e)&&e.length===t.length&&t.every((t,n)=>k(e[n],t,`float`));if(typeof t==`number`)return typeof e==`number`&&Math.abs(e-t)<=1e-6*Math.max(1,Math.abs(t))}if(Array.isArray(t)||Array.isArray(e)){let r=D(e),i=D(t);if(!Array.isArray(r)||!Array.isArray(i)||r.length!==i.length)return!1;if(n===`deepset`){let e=e=>Array.isArray(e)?[...e].sort((e,t)=>O(e)<O(t)?-1:1):e;r=r.map(e),i=i.map(e)}if(n===`set`||n===`deepset`){let e=(e,t)=>O(e)<O(t)?-1:+(O(e)>O(t));r=[...r].sort(e),i=[...i].sort(e)}return r.every((e,t)=>k(e,i[t],`exact`))}return e===t||e==null&&t==null}function A(e,t,n){return e.filter(e=>typeof e.i==`number`).map(e=>{let r=e.i;return e.error?{i:r,ok:!1,error:String(e.error),ms:e.ms}:{i:r,ok:k(e.got,t[r].out,n),got:e.got,ms:e.ms}})}const oe=e=>e.filter(e=>typeof e.label==`string`),j=e=>e.slice(0,-2),M=e=>e.endsWith(`[]`),N=e=>M(e)?`vector<${N(j(e))}>`:{int:`int`,float:`double`,bool:`bool`,str:`string`,void:`void`,List:`ListNode*`,Tree:`TreeNode*`}[e],P=e=>M(e)?`[]${P(j(e))}`:{int:`int`,float:`float64`,bool:`bool`,str:`string`,void:``,List:`*ListNode`,Tree:`*TreeNode`}[e],F=e=>e[0].toUpperCase()+e.slice(1);function I(e,t){if(M(t))return`${e.length} ${e.map(e=>I(e,j(t))).join(` `)}`;if(t===`str`){let t=e;return`${new TextEncoder().encode(t).length}:${t}`}return t===`bool`?e?`1`:`0`:t===`List`?I(e,`int[]`):t===`Tree`?`${e.length} ${e.map(e=>e===null?`n`:e).join(` `)}`:String(e)}function L(e,t){return e.kind===`fn`?t.map(t=>e.args.map((e,n)=>I(t.in[n],e.type)).join(` `)).join(`
`)+`
`:t.map(t=>{let[n,...r]=t.in;return`${e.ctor.map((e,t)=>I(n[t+1],e.type)).join(` `)} ${r.length} ${r.map(t=>{let n=e.methods.findIndex(e=>e.name===t[0]);return`${n} ${e.methods[n].args.map((e,n)=>I(t[n+1],e.type)).join(` `)}`}).join(` `)}`}).join(`
`)+`
`}const se=`algorithm array bitset climits cmath cstdint cstdio cstdlib cstring deque functional iomanip iostream limits list map memory numeric optional queue set sstream stack string string_view tuple unordered_map unordered_set utility variant vector`.split(` `).map(e=>`#include <${e}>`).join(`
`)+`
using namespace std;
struct ListNode { int val; ListNode* next; ListNode(int v = 0, ListNode* n = nullptr) : val(v), next(n) {} };
struct TreeNode { int val; TreeNode* left; TreeNode* right; TreeNode(int v = 0, TreeNode* l = nullptr, TreeNode* r = nullptr) : val(v), left(l), right(r) {} };
`;function ce(e,t,n){let r=se+`
namespace bl {
inline string esc(const string& s) { string o = "\\""; char b[8]; for (unsigned char c : s) { if (c == '"' || c == '\\\\') { o += '\\\\'; o += (char)c; } else if (c < 32) { snprintf(b, 8, "\\\\u%04x", c); o += b; } else o += (char)c; } return o + "\\""; }
inline string js(bool v) { return v ? "true" : "false"; }
inline string js(int v) { return to_string(v); }
inline string js(long v) { return to_string(v); }
inline string js(long long v) { return to_string(v); }
inline string js(unsigned v) { return to_string(v); }
inline string js(unsigned long v) { return to_string(v); }
inline string js(char v) { return esc(string(1, v)); }
inline string js(double v) { ostringstream o; o << setprecision(15) << v; return o.str(); }
inline string js(const char* v) { return esc(v); }
inline string js(const string& v) { return esc(v); }
inline string js(ListNode* n) { string o = "["; int k = 0; for (; n && k < 100000; n = n->next, k++) o += (k ? "," : "") + to_string(n->val); return o + "]"; }
inline string js(TreeNode* r) { vector<string> v; deque<TreeNode*> q{r}; while (!q.empty()) { auto n = q.front(); q.pop_front(); if (!n) { v.push_back("null"); continue; } v.push_back(to_string(n->val)); q.push_back(n->left); q.push_back(n->right); } while (!v.empty() && v.back() == "null") v.pop_back(); string o = "["; for (size_t i = 0; i < v.size(); i++) o += (i ? "," : "") + v[i]; return o + "]"; }
template <class T> string js(const optional<T>& v) { return v ? js(*v) : "null"; }
template <class A, class B> string js(const pair<A, B>& v) { return "[" + js(v.first) + "," + js(v.second) + "]"; }
template <class T> string js(const vector<T>& v) { string o = "["; for (size_t i = 0; i < v.size(); i++) { if (i) o += ","; T x = v[i]; o += js(x); } return o + "]"; }
template <class T, size_t N> string js(const array<T, N>& v) { return js(vector<T>(v.begin(), v.end())); }
template <class K, class V> string js(const map<K, V>& v) { string o = "{"; bool f = true; for (auto& [k, x] : v) { if (!f) o += ","; f = false; o += js(k) + ":" + js(x); } return o + "}"; }
inline void rd(int& x) { cin >> x; }
inline void rd(double& x) { cin >> x; }
inline void rd(bool& x) { int k; cin >> k; x = k; }
inline void rd(string& s) { size_t n; char c; cin >> n; cin.get(c); s.resize(n); if (n) cin.read(&s[0], n); }
template <class T> void rd(vector<T>& v) { int n; cin >> n; v.clear(); v.reserve(n); for (int i = 0; i < n; i++) { T x; rd(x); v.push_back(move(x)); } }
inline void rd(ListNode*& h) { vector<int> v; rd(v); h = nullptr; for (int i = (int)v.size() - 1; i >= 0; i--) h = new ListNode(v[i], h); }
inline void rd(TreeNode*& r) { int n; cin >> n; vector<string> t(n); for (auto& s : t) cin >> s; r = nullptr; if (!n || t[0] == "n") return; r = new TreeNode(stoi(t[0])); deque<TreeNode*> q{r}; int i = 1; while (i < n) { auto p = q.front(); q.pop_front(); if (t[i] != "n") { p->left = new TreeNode(stoi(t[i])); q.push_back(p->left); } i++; if (i < n && t[i] != "n") { p->right = new TreeNode(stoi(t[i])); q.push_back(p->right); } i++; } }
}
template <class A, class B> void check(const string& label, const A& got, const B& want) { bool ok = (got == want); cout << endl << "\\x01{\\"label\\":" << bl::esc(label) << ",\\"ok\\":" << (ok ? "true" : "false") << ",\\"got\\":" << bl::esc(bl::js(got)) << ",\\"want\\":" << bl::esc(bl::js(want)) << "}" << endl; }
#line 1 "main.cpp"
`,i=e.replace(/^#include\s*<bits\/stdc\+\+\.h>/m,`//$&`);if(n)return{src:`${r}${i}
#line 1 "judge.cpp"
#include <chrono>
${le(n)}`,userStart:0};if(t===void 0)return{src:`${r}${i}
`,userStart:0};let a=/\bint\s+main\s*\(/.test(i);return{src:`${r}${i.replace(/\bint\s+main\s*\(/,`int user_main(`)}
#line 1 "tests.cpp"
${t.includes(`void tests(`)?t:`void tests() {
#line 1 "tests.cpp"
${t}
}`}
int main() { ${a?`user_main();`:``} tests(); }
`,userStart:0}}function le(e){let t=`chrono::duration<double, milli>(chrono::steady_clock::now().time_since_epoch()).count()`,n=e=>`int main() { ios::sync_with_stdio(false); int T; cin >> T; for (int i = 0; i < T; i++) { ${e} cout << "\\n\\x01{\\"i\\":" << i << ",\\"got\\":" << r << ",\\"ms\\":" << (${t} - t0) << "}" << endl; } }`;if(e.kind===`fn`){let r=e.ret===`void`;return n(`${e.args.map(e=>`${N(e.type)} ${e.name}_; bl::rd(${e.name}_);`).join(` `)} double t0 = ${t}; ${r?`${e.name}(${e.args.map(e=>e.name+`_`).join(`, `)}); string r = bl::js(${e.args[0].name}_);`:`auto res = ${e.name}(${e.args.map(e=>e.name+`_`).join(`, `)}); string r = bl::js(res);`}`)}let r=e.methods.map((e,t)=>`case ${t}: { ${e.args.map(e=>`${N(e.type)} ${e.name}_; bl::rd(${e.name}_);`).join(` `)} ${e.ret===`void`?`o.${e.name}(${e.args.map(e=>e.name+`_`).join(`, `)}); r += "null";`:`r += bl::js(o.${e.name}(${e.args.map(e=>e.name+`_`).join(`, `)}));`} break; }`).join(` `);return n(`${e.ctor.map(e=>`${N(e.type)} ${e.name}_; bl::rd(${e.name}_);`).join(` `)} double t0 = ${t}; ${e.name} o${e.ctor.length?`(${e.ctor.map(e=>e.name+`_`).join(`, `)})`:``}; int n; cin >> n; string r = "["; for (int j = 0; j < n; j++) { if (j) r += ","; int k; cin >> k; switch (k) { ${r} } } r += "]";`)}function ue(e,t,n){let r=/^\s*package\s+main/m.test(e)?e:`package main; ${e}`;if(t===void 0&&!n)return{"main.go":r};let i=/^func\s+main\s*\(\s*\)/m.test(r);r=r.replace(/^func\s+main\s*\(\s*\)/m,`func userMain()`);let a={"main.go":r,"zz_lib.go":`package main

import (
	"bufio"
	"encoding/json"
	"fmt"
	"io"
	"os"
	"reflect"
	"strconv"
	"time"
)

type ListNode struct {
	Val  int
	Next *ListNode
}
type TreeNode struct {
	Val         int
	Left, Right *TreeNode
}

var blIn = bufio.NewReaderSize(os.Stdin, 1<<16)

func blTok() string {
	var b []byte
	for {
		c, e := blIn.ReadByte()
		if e != nil {
			break
		}
		if c == ' ' || c == '\\n' {
			if len(b) > 0 {
				break
			}
			continue
		}
		if c == ':' {
			break
		}
		b = append(b, c)
	}
	return string(b)
}
func blInt() int { n, _ := strconv.Atoi(blTok()); return n }
func blRead(p any) { blVal(reflect.ValueOf(p).Elem()) }
func blVal(v reflect.Value) {
	switch x := v.Addr().Interface().(type) {
	case **ListNode:
		n := blInt()
		var head ListNode
		t := &head
		for i := 0; i < n; i++ {
			t.Next = &ListNode{Val: blInt()}
			t = t.Next
		}
		*x = head.Next
		return
	case **TreeNode:
		n := blInt()
		s := make([]string, n)
		for i := range s {
			s[i] = blTok()
		}
		mk := func(i int) *TreeNode {
			if i >= n || s[i] == "n" {
				return nil
			}
			k, _ := strconv.Atoi(s[i])
			return &TreeNode{Val: k}
		}
		root := mk(0)
		*x = root
		q := []*TreeNode{root}
		for i := 1; i < n; i += 2 {
			p := q[0]
			q = q[1:]
			if p.Left = mk(i); p.Left != nil {
				q = append(q, p.Left)
			}
			if p.Right = mk(i + 1); p.Right != nil {
				q = append(q, p.Right)
			}
		}
		return
	}
	switch v.Kind() {
	case reflect.Int:
		v.SetInt(int64(blInt()))
	case reflect.Float64:
		f, _ := strconv.ParseFloat(blTok(), 64)
		v.SetFloat(f)
	case reflect.Bool:
		v.SetBool(blInt() == 1)
	case reflect.String:
		b := make([]byte, blInt())
		io.ReadFull(blIn, b)
		v.SetString(string(b))
	case reflect.Slice:
		n := blInt()
		s := reflect.MakeSlice(v.Type(), n, n)
		for i := 0; i < n; i++ {
			blVal(s.Index(i))
		}
		v.Set(s)
	}
}
func blPlain(x any) any {
	switch n := x.(type) {
	case *ListNode:
		o := []int{}
		for ; n != nil && len(o) < 100000; n = n.Next {
			o = append(o, n.Val)
		}
		return o
	case *TreeNode:
		o := []any{}
		q := []*TreeNode{n}
		for len(q) > 0 {
			t := q[0]
			q = q[1:]
			if t == nil {
				o = append(o, nil)
				continue
			}
			o = append(o, t.Val)
			q = append(q, t.Left, t.Right)
		}
		for len(o) > 0 && o[len(o)-1] == nil {
			o = o[:len(o)-1]
		}
		return o
	}
	return x
}
func blEmit(v any) { b, _ := json.Marshal(v); fmt.Printf("\\n\\x01%s\\n", b) }
func blNow() float64 { return float64(time.Now().UnixNano()) / 1e6 }
func check(label string, got, want any) {
	blEmit(map[string]any{"label": label, "ok": reflect.DeepEqual(got, want), "got": fmt.Sprintf("%#v", got), "want": fmt.Sprintf("%#v", want)})
}
`};if(n)a[`zz_judge.go`]=`package main

func main() {
	T := blInt()
	for i := 0; i < T; i++ {
${de(n)}
	}
}
`;else{let e=/^import\s*(?:\([\s\S]*?\n\)\n|"[^"]+"\n)/.exec(t)?.[0]??``;a[`zz_tests.go`]=`package main
${e}
func main() {
${i?`	userMain()
`:``}//line tests.go:1
${t.slice(e.length)}
}
`}return a}function de(e){let t=e=>`var ${e.name}_ ${P(e.type)}; blRead(&${e.name}_);`,n=e=>e.map(e=>e.name+`_`).join(`, `),r=`blEmit(map[string]any{"i": i, "got": blPlain(r), "ms": blNow() - t0})`;return e.kind===`fn`?`${e.args.map(t).join(` `)} t0 := blNow(); ${e.ret===`void`?`${e.name}(${n(e.args)}); r := ${e.args[0].name}_`:`r := ${e.name}(${n(e.args)})`}; ${r}`:`${e.ctor.map(t).join(` `)} t0 := blNow(); o := New${e.name}(${n(e.ctor)}); n := blInt(); r := []any{}
for j := 0; j < n; j++ { switch blInt() {
${e.methods.map((e,r)=>`case ${r}: ${e.args.map(t).join(` `)} ${e.ret===`void`?`o.${F(e.name)}(${n(e.args)}); r = append(r, nil)`:`r = append(r, blPlain(o.${F(e.name)}(${n(e.args)})))`}`).join(`
`)}
} }; ${r}`}const et=String.raw`
import sys, io, json, time, traceback, copy, builtins
from collections import deque as _deque

# Letting go of a long chain makes Python free one node inside the next, and a browser's stack is too small for that.
# So every node is kept here until the case is over, and then the links are cut one by one.
_nodes = []
def _free(first=0):
    for n in _nodes[first:]:
        if isinstance(n, ListNode): n.next = None
        else: n.left = n.right = None
    del _nodes[first:]

class ListNode:
    def __init__(self, val=0, next=None):
        self.val, self.next = val, next
        _nodes.append(self)
    def __repr__(self):
        out, n = [], self
        while n and len(out) < 20:
            out.append(str(n.val)); n = n.next
        return " -> ".join(out)

class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val, self.left, self.right = val, left, right
        _nodes.append(self)
    def __repr__(self):
        return f"TreeNode({self.val})"

def _to_list(xs):
    head = None
    for x in reversed(xs): head = ListNode(x, head)
    return head
def _from_list(n):
    out = []
    while n and len(out) < 100000: out.append(n.val); n = n.next
    return out
def _to_tree(xs):
    if not xs or xs[0] is None: return None
    root = TreeNode(xs[0]); q = _deque([root]); i = 1
    while i < len(xs):
        p = q.popleft()
        if xs[i] is not None: p.left = TreeNode(xs[i]); q.append(p.left)
        i += 1
        if i < len(xs) and xs[i] is not None: p.right = TreeNode(xs[i]); q.append(p.right)
        i += 1
    return root
def _from_tree(r):
    out, q = [], _deque([r])
    while q:
        n = q.popleft()
        if n is None: out.append(None); continue
        out.append(n.val); q.append(n.left); q.append(n.right)
    while out and out[-1] is None: out.pop()
    return out
def _conv(v, t): return _to_list(v) if t == "List" else _to_tree(v) if t == "Tree" else copy.deepcopy(v)
def _plain(v, t=None):
    if isinstance(v, ListNode) or (v is None and t == "List"): return _from_list(v)
    if isinstance(v, TreeNode) or (v is None and t == "Tree"): return _from_tree(v)
    if isinstance(v, (set, frozenset)): return sorted(v, key=repr)
    if isinstance(v, (list, tuple, _deque)): return [_plain(x) for x in v]
    if isinstance(v, dict): return {str(k): _plain(x) for k, x in v.items()}
    if hasattr(v, "__iter__") and not isinstance(v, str): return [_plain(x) for x in v]
    return v

def _err(e, code):
    line = None
    if isinstance(e, SyntaxError) and e.filename == "main.py":
        line = e.lineno; msg = f"{type(e).__name__}: {e.msg}"
    else:
        for f in traceback.extract_tb(e.__traceback__):
            if f.filename == "main.py": line = f.lineno
        msg = "".join(traceback.format_exception_only(e)).strip()
    return {"message": msg, "line": line, "kind": "compile" if isinstance(e, SyntaxError) else "runtime"}

def _short(v, n=48):
    try: s = repr(v)
    except Exception: s = object.__repr__(v)
    return s if len(s) <= n else s[: n - 1] + "…"
def _val(v):
    if isinstance(v, (list, tuple, _deque)) and len(v) <= 400:
        xs = list(v); return {"k": "l", "items": [_short(x, 14) for x in xs[:24]], "more": max(0, len(xs) - 24), "kind": type(v).__name__}
    if isinstance(v, str) and 1 < len(v) <= 24: return {"k": "l", "items": list(v), "more": 0, "kind": "str"}
    if isinstance(v, (set, frozenset)): return {"k": "l", "items": [_short(x, 14) for x in list(v)[:24]], "more": max(0, len(v) - 24), "kind": "set"}
    if isinstance(v, dict): return {"k": "d", "items": [[_short(k, 14), _short(x, 22)] for k, x in list(v.items())[:14]], "more": max(0, len(v) - 14)}
    return {"k": "v", "s": _short(v)}

class _Stop(BaseException): pass

def _run(req_json):
    req = json.loads(req_json)
    code, tests, prob = req["code"], req.get("tests"), req.get("problem")
    buf = io.StringIO(); res = {"checks": [], "error": None, "trace": None, "cases": None}
    ns = {"__name__": "__main__", "ListNode": ListNode, "TreeNode": TreeNode}
    def check(label, got, want=True):
        ok = (got == want) and (type(got) is type(want) or not isinstance(want, bool))
        if not ok and isinstance(want, float) and isinstance(got, (int, float)): ok = abs(got - want) <= 1e-6 * max(1, abs(want))
        res["checks"].append({"label": label, "ok": bool(ok), "got": _short(got, 300), "want": _short(want, 300)})
    def raises(exc, fn, *a, **k):
        try: fn(*a, **k)
        except exc: return True
        except Exception: return False
        return False
    old = sys.stdout, sys.stderr, builtins.input
    sys.stdout = sys.stderr = buf
    def no_input(prompt=""): raise RuntimeError("input() isn't available here. Put the value in a variable instead.")
    builtins.input = no_input
    sys.setrecursionlimit(3000)
    t0 = time.perf_counter()
    frames = []
    LIMIT = 1500
    def tracer(fr, ev, arg):
        if fr.f_code.co_filename != "main.py": return None
        if ev in ("line", "return", "exception"):
            if len(frames) >= LIMIT: raise _Stop()
            hide = ("__", "ListNode", "TreeNode")
            vs = [(k, _val(v)) for k, v in fr.f_locals.items() if not k.startswith(hide) and not callable(v) and type(v).__name__ != "module"]
            if ev == "return" and fr.f_code.co_name != "<module>": vs.append(("returns", _val(arg)))
            frames.append({"line": fr.f_lineno, "fn": fr.f_code.co_name, "vars": vs[:16], "out": len(buf.getvalue()), "event": ev})
        return tracer
    try:
        obj = compile(code, "main.py", "exec")
        if req.get("trace"): sys.settrace(tracer)
        try: exec(obj, ns)
        finally: sys.settrace(None)
        if prob:
            sig, res["cases"] = prob["sig"], []
            trace_case = req.get("traceCase"); mine = len(_nodes)
            todo = list(enumerate(prob["cases"])) if trace_case is None else [(trace_case, prob["cases"][trace_case])]
            for i, c in todo:
                try:
                    if sig["kind"] == "fn":
                        if sig["name"] not in ns: raise NameError(f"The judge calls a function named {sig['name']}, and it isn't defined.")
                        args = [_conv(v, a["type"]) for v, a in zip(c["in"], sig["args"])]
                        t = time.perf_counter()
                        if trace_case is not None: sys.settrace(tracer)
                        try: got = ns[sig["name"]](*args)
                        finally: sys.settrace(None)
                        ms = (time.perf_counter() - t) * 1000
                        got = _plain(args[0], sig["args"][0]["type"]) if sig["ret"] == "void" else _plain(got, sig["ret"])
                    else:
                        t = time.perf_counter(); ctor, ops = c["in"][0], c["in"][1:]
                        if trace_case is not None: sys.settrace(tracer)
                        try:
                            o = ns[sig["name"]](*ctor[1:]); got = [getattr(o, op[0])(*op[1:]) for op in ops]
                        finally: sys.settrace(None)
                        ms = (time.perf_counter() - t) * 1000; got = [_plain(g) for g in got]
                    res["cases"].append({"i": i, "got": got, "ms": ms})
                except Exception as e:
                    er = _err(e, code); res["cases"].append({"i": i, "error": er["message"] + (f" (line {er['line']})" if er["line"] else ""), "ms": 0})
                    if len([x for x in res["cases"] if x.get("error")]) >= 3: break
                finally: _free(mine)
        if tests is not None:
            ns.update(check=check, raises=raises, out=lambda: buf.getvalue(), src=code)
            try: exec(compile(tests, "tests.py", "exec"), ns)
            except Exception as e:
                er = _err(e, code); res["checks"].append({"label": "Your code ran without crashing", "ok": False, "got": er["message"] + (f" (line {er['line']})" if er["line"] else ""), "want": "no error"})
    except _Stop: pass
    except BaseException as e:
        if isinstance(e, KeyboardInterrupt): raise
        res["error"] = _err(e, code)
    finally:
        sys.settrace(None); sys.stdout, sys.stderr, builtins.input = old; _free()
    res["stdout"] = buf.getvalue()[:60000]; res["ms"] = (time.perf_counter() - t0) * 1000
    if req.get("trace") or req.get("traceCase") is not None: res["trace"] = frames
    return json.dumps(res, default=str)
`,R=e=>{let t;return()=>t??=e().catch(e=>{throw t=void 0,e})},z=new TextEncoder,B=new TextDecoder,V=()=>performance.now();function tt(e){let t=R(async()=>{let t=await e.pyodide();return t.runPython(et),t.globals.get(`_run`)});return{async run(e){let n=await t(),r=JSON.parse(n(JSON.stringify(e)));return{stdout:r.stdout,error:r.error??void 0,checks:r.checks,trace:r.trace??void 0,ms:r.ms,cases:r.cases&&e.problem?A(r.cases,e.problem.cases,e.problem.cmp):void 0}}}}const H=(e,t=0)=>{if(typeof e==`string`)return t?JSON.stringify(e):e;if(typeof e==`bigint`)return`${e}n`;if(typeof e==`function`)return`[Function: ${e.name||`anonymous`}]`;if(typeof e==`symbol`||typeof e!=`object`||!e)return Object.is(e,-0)?`-0`:String(e);if(e instanceof Error)return`${e.name}: ${e.message}`;if(e instanceof Promise)return`Promise { … }`;if(t>3)return Array.isArray(e)?`[…]`:`{…}`;if(Array.isArray(e))return e.length?`[ ${e.map(e=>H(e,t+1)).join(`, `)} ]`:`[]`;if(e instanceof Map)return`Map(${e.size}) { ${[...e].map(([e,n])=>`${H(e,1)} => ${H(n,t+1)}`).join(`, `)} }`;if(e instanceof Set)return`Set(${e.size}) { ${[...e].map(e=>H(e,t+1)).join(`, `)} }`;let n=Object.getPrototypeOf(e)?.constructor?.name,r=Object.entries(e).map(([e,n])=>`${/^[\w$]+$/.test(e)?e:JSON.stringify(e)}: ${H(n,t+1)}`).join(`, `);return`${n&&n!==`Object`?n+` `:``}${r?`{ ${r} }`:`{}`}`};function U(e,t){if(Object.is(e,t))return!0;if(typeof e==`number`&&typeof t==`number`)return!Number.isInteger(t)&&Math.abs(e-t)<=1e-9*Math.max(1,Math.abs(t));if(typeof e!=`object`||typeof t!=`object`||!e||!t||Array.isArray(e)!==Array.isArray(t))return!1;if(e instanceof Map&&t instanceof Map||e instanceof Set&&t instanceof Set)return U([...e],[...t]);let n=Object.keys(e),r=Object.keys(t);return n.length===r.length&&n.every(n=>n in t&&U(e[n],t[n]))}async function W(e,t){let n={stdout:``,checks:[],ms:0},r=[],i=0,a=(...e)=>{let t=e.map(e=>H(e)).join(` `);(i+=t.length)<6e4&&r.push(t)},o={log:a,info:a,warn:a,error:a,debug:a,table:a},s=(e,t,...r)=>{let i=!r.length||r[0];n.checks.push({label:e,ok:U(t,i),got:H(t,1).slice(0,300),want:H(i,1).slice(0,300)})},c=[],l=``;if(t.problem){let{sig:e}=t.problem;l=e.kind===`fn`?`
;for (let __i = 0; __i < __cases.length; __i++) { const __a = __cases[__i].in.map((v, k) => __in(v, __sig.args[k].type)); const __t = performance.now(); try { const __r = await ${e.name}(...__a); __rec({ i: __i, got: __sig.ret === 'void' ? __pl(__a[0], __sig.args[0].type) : __pl(__r, __sig.ret), ms: performance.now() - __t }); } catch (e) { __rec({ i: __i, error: String(e), ms: 0 }); if (__i > 2) break; } }`:`
;for (let __i = 0; __i < __cases.length; __i++) { const [__c, ...__ops] = __cases[__i].in; const __t = performance.now(); try { const __o = new ${e.name}(...__c.slice(1)); const __r = __ops.map((o) => __pl(__o[o[0]](...o.slice(1)))); __rec({ i: __i, got: __r, ms: performance.now() - __t }); } catch (e) { __rec({ i: __i, error: String(e), ms: 0 }); if (__i > 2) break; } }`}let u=V(),d=Object.getPrototypeOf(async()=>{}).constructor,f=e=>new Promise(t=>setTimeout(t,e)),p,m=[`console`,`check`,`out`,`sleep`,`__cases`,`__sig`,`__rec`,`src`,`typeIs`],h=e=>`"use strict";${`
class ListNode { constructor(val = 0, next = null) { this.val = val; this.next = next; } }
class TreeNode { constructor(val = 0, left = null, right = null) { this.val = val; this.left = left; this.right = right; } }
`.replace(/\n/g,` `)}${`
const __toL = (xs) => { let h = null; for (let i = xs.length - 1; i >= 0; i--) h = new ListNode(xs[i], h); return h; };
const __frL = (n) => { const o = []; for (; n && o.length < 1e5; n = n.next) o.push(n.val); return o; };
const __toT = (xs) => { if (!xs.length || xs[0] === null) return null; const r = new TreeNode(xs[0]), q = [r]; for (let i = 1; i < xs.length; ) { const p = q.shift(); if (xs[i] !== null) q.push((p.left = new TreeNode(xs[i]))); i++; if (i < xs.length && xs[i] !== null) q.push((p.right = new TreeNode(xs[i]))); i++; } return r; };
const __frT = (r) => { const o = [], q = [r]; while (q.length) { const n = q.shift(); if (!n) { o.push(null); continue; } o.push(n.val); q.push(n.left, n.right); } while (o.length && o[o.length - 1] === null) o.pop(); return o; };
const __in = (v, t) => t === 'List' ? __toL(v) : t === 'Tree' ? __toT(v) : structuredClone(v);
const __pl = (v, t) => v instanceof ListNode || (v == null && t === 'List') ? __frL(v) : v instanceof TreeNode || (v == null && t === 'Tree') ? __frT(v) : v instanceof Set ? [...v] : v === undefined ? null : v;
`.replace(/\n/g,` `)}
${e}
${l};__phase.t=1;
${t.tests??``}`,g={t:0},_=()=>{};try{p=new d(...m,`__phase`,h(e))}catch(t){let r=String(t);return{...n,error:{message:r,kind:`compile`,line:await nt(e)},ms:0}}try{await p(o,s,()=>r.join(`
`),f,t.problem?.cases,t.problem?.sig,e=>c.push(e),e,_,g)}catch(t){let r=t,i=/<anonymous>:(\d+):\d+/.exec(r?.stack??``),a=i?i[1]-3:void 0,o=r instanceof Error?`${r.name}: ${r.message}`:`Uncaught ${H(t,1)}`;g.t?n.checks.push({label:`Your code ran without crashing`,ok:!1,got:o,want:`no error`}):n.error={message:o,kind:`runtime`,line:a&&a>0&&a<=e.split(`
`).length?a:void 0}}return n.stdout=r.join(`
`),n.ms=V()-u,t.problem&&(n.cases=A(c,t.problem.cases,t.problem.cmp)),n}async function nt(e){try{let{transform:t}=await import(`./esm-DNZKV2OW.js`);t(`async () => {
${e}
}`,{transforms:[`typescript`]})}catch(t){let n=t.loc?.line;return n?Math.min(n-1,e.split(`
`).length):void 0}}function rt(e){let t=R(async()=>{let{ts:t,libs:n}=await e.ts(),r=/* @__PURE__ */ new Map,i=(e,n)=>t.createSourceFile(e,n,t.ScriptTarget.ES2022,!0),a;return(e,o)=>{let s={"/prelude.d.ts":`
declare class ListNode { val: number; next: ListNode | null; constructor(val?: number, next?: ListNode | null); }
declare class TreeNode { val: number; left: TreeNode | null; right: TreeNode | null; constructor(val?: number, left?: TreeNode | null, right?: TreeNode | null); }
declare function check(label: string, got: unknown, want: unknown): void;
declare function out(): string;
declare const src: string;
declare const sleep: (ms: number) => Promise<void>;
type Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends (<T>() => T extends B ? 1 : 2) ? true : false;
declare function typeIs<T extends true>(): void;
declare const console: { log(...a: unknown[]): void; error(...a: unknown[]): void; warn(...a: unknown[]): void };
declare function setTimeout(f: () => void, ms?: number): number; declare function clearTimeout(id: number): void; declare function setInterval(f: () => void, ms?: number): number; declare function clearInterval(id: number): void; declare function structuredClone<T>(x: T): T; declare const performance: { now(): number };`,"/main.ts":`${e}
${o}`},c=t.createProgram([`/prelude.d.ts`,`/main.ts`],{strict:!0,target:t.ScriptTarget.ES2022,module:t.ModuleKind.ESNext,moduleDetection:t.ModuleDetectionKind.Force,noEmit:!0,lib:[`lib.es2022.d.ts`],types:[]},{getSourceFile:e=>{if(e===`/main.ts`)return i(e,s[e]);if(!r.has(e)){let t=s[e]??n[e.replace(/^\//,``)];if(t===void 0)return;r.set(e,i(e,t))}return r.get(e)},getDefaultLibFileName:()=>`/lib.es2022.d.ts`,writeFile:()=>{},getCurrentDirectory:()=>`/`,getCanonicalFileName:e=>e,useCaseSensitiveFileNames:()=>!0,getNewLine:()=>`
`,fileExists:e=>e in s||e.slice(1)in n,readFile:e=>s[e]??n[e.slice(1)]},a);a=c;let l=c.getSourceFile(`/main.ts`),u=e.split(`
`).length;return[...c.getSyntacticDiagnostics(l),...c.getSemanticDiagnostics(l)].map(e=>({line:l.getLineAndCharacterOfPosition(e.start??0).line+1,message:t.flattenDiagnosticMessageText(e.messageText,`
`),max:u})).filter(e=>!/Top-level 'await'|top-level 'await'/.test(e.message))}});return{async run(e){let n=(await t())(e.code,e.tests??``);if(n.length){let e=n.filter(e=>e.line<=e.max),t=e[0]??n[0];return{stdout:``,checks:[],ms:0,error:{kind:`compile`,message:e.length?`Type error: ${t.message}`:`Your types don't satisfy the tests: ${t.message}`,line:e.length?t.line:void 0}}}let{transform:r}=await import(`./esm-DNZKV2OW.js`),i=(e=>r(e,{transforms:[`typescript`],disableESTransforms:!0}).code.replace(/^export \{\};?$/m,``))(`${e.code}
/*__SPLIT__*/
${e.tests??``}`).split(`/*__SPLIT__*/`);return W(i[0].replace(/\n$/,``),{...e,tests:e.tests===void 0?void 0:i[1]})}}}function it(e){let t=R(()=>e.sql()),n=e=>e.columns.join()===`id,parent,notused,detail`?{cols:[`plan`],rows:e.values.map(e=>[e[3]])}:{cols:e.columns,rows:e.values};return{async run(e){let r=await t(),i=V(),a={stdout:``,checks:[],ms:0,tables:[]},o=JSON.parse(e.tests||`{}`),s=(e,t)=>{let i=new r.Database;try{i.run(`PRAGMA foreign_keys = ON;`),e&&i.run(e);let r=i.exec(t).map(n);return o.after&&(r=i.exec(o.after).map(n)),r}finally{i.close()}};try{a.tables=s(e.seed??``,e.code)}catch(e){return{...a,error:{message:String(e.message??e),kind:`runtime`}}}let c=e=>typeof e==`number`?Math.round(e*1e6)/1e6:e,l=(e,t,n)=>{let r=t.at(-1),i=n.at(-1),s=e=>{let t=(e?.rows??[]).map(e=>JSON.stringify(e.map(c)));return o.ordered?t:t.sort()},l=JSON.stringify(s(r))===JSON.stringify(s(i));a.checks.push({label:e,ok:l,got:`${r?.rows.length??0} rows, ${r?.cols.length??0} columns`,want:`${i?.rows.length??0} rows, ${i?.cols.length??0} columns (${i?.cols.join(`, `)??`none`})`})};if(o.solution&&(l(o.ordered?`Right rows, in the right order`:`Right rows`,a.tables,s(e.seed??``,o.solution)),o.seed2))try{l(`Still right on different data`,s(o.seed2,e.code),s(o.seed2,o.solution))}catch(e){a.checks.push({label:`Still right on different data`,ok:!1,got:String(e),want:`no error`})}return a.ms=V()-i,a}}}var G=class extends Error{};async function K(e,t,n,r,i=4e5){let a=[],o=0,s=()=>new ie(e=>{if((o+=e.length)>i)throw new G(`output limit`);a.push(B.decode(e,{stream:!0}))}),c=[new S(new w(z.encode(n))),s(),s(),...r?[new re(`/`,r)]:[]],l=new ne(t,[`PWD=/`,`GOOS=wasip1`,`GOARCH=wasm`,`GOROOT=/goroot`,`TMPDIR=/tmp`],c,{debug:!1}),u=await WebAssembly.instantiate(e,{wasi_snapshot_preview1:l.wasiImport}),d=0,f;try{d=l.start(u)}catch(e){d=1,f=e instanceof G?`The program printed far too much, so it was stopped. Look for a loop that never ends.`:e instanceof WebAssembly.RuntimeError?at(e.message):String(e)}return{code:d,out:a.join(``),crash:f}}const at=e=>/unreachable/.test(e)?`The program aborted (an assert, an uncaught error or undefined behaviour).`:/out of bounds/.test(e)?`The program touched memory outside its bounds (like an index past the end, or a bad pointer).`:/divide by zero/.test(e)?`Division by zero.`:/stack|recursion/i.test(e)?`Stack overflow: the recursion never reached its base case.`:e,q=(e,t,n)=>{let{stdout:r,recs:i}=ae(e);return{stdout:t.tests!==void 0||t.problem?r.replace(/\n{2,}/g,`
`).replace(/^\n/,``):r,checks:oe(i),cases:t.problem?A(i,t.problem.cases,t.problem.cmp):void 0,ms:n}};function J(e){let t=/* @__PURE__ */ new Map;return async n=>{if(t.has(n))return t.get(n);let r=await e(n);return t.set(n,r),t.size>6&&t.delete(t.keys().next().value),r}}function ot(e){let t=R(()=>e.clang()),n=J(async n=>{let{runClang:r}=await t(),i=[],a=e=>{e&&i.push(B.decode(e))};e.progress(`Compiling C++`);try{let e=await r([`clang++`,`-std=c++20`,`-O1`,`-fno-exceptions`,`-Wall`,`-Wno-unused-variable`,`-Wno-sign-compare`,`-fno-caret-diagnostics`,`main.cpp`,`-o`,`a.wasm`],{"main.cpp":n},{stdout:a,stderr:a});return{mod:await WebAssembly.compile(e[`a.wasm`])}}catch{return{err:i.join(``)||`The compiler stopped without saying why.`}}});return{async run(e){let{src:t}=ce(e.code,e.tests,e.problem?.sig),r=await n(t);if(!r.mod){let e=/main\.cpp:(\d+):\d+: error: ([^\n]*)/.exec(r.err)??/tests\.cpp:(\d+):\d+: error: ([^\n]*)/.exec(r.err)??/judge\.cpp:(\d+):\d+: error: ([^\n]*)/.exec(r.err),t=/main\.cpp:\d+:\d+: error/.test(r.err);return{stdout:``,checks:[],ms:0,error:{kind:`compile`,message:e?`${t?``:`The tests could not use your code: `}${e[2]}`:r.err.slice(0,600),line:t&&e?+e[1]:void 0}}}let i=V(),a=await K(r.mod,[`a`],e.problem?`${e.problem.cases.length}
${L(e.problem.sig,e.problem.cases)}`:``),o=q(a.out,e,V()-i);return(a.crash||a.code)&&(o.error={kind:`runtime`,message:a.crash??`The program exited with code ${a.code}.`}),o}}}function st(e){let t=R(async()=>{let t=await e.go(),n=``,r=/* @__PURE__ */ new Map;for(let[e,i]of t.pkgs){let t=e.replaceAll(`/`,`__`)+`.a`;r.set(t,new w(i,{readonly:!0})),n+=`packagefile ${e}=/pkg/${t}
`}return{...t,dir:new E(r),cfg:z.encode(n),known:new Set(t.pkgs.keys())}}),n=J(async n=>{let r=await t(),i=JSON.parse(n);e.progress(`Compiling Go`);let a=new Map([...Object.entries(i).map(([e,t])=>[e,new w(z.encode(t))]),[`cfg`,new w(r.cfg)],[`pkg`,r.dir],[`tmp`,new E(/* @__PURE__ */ new Map)]]),o=await K(r.compile,[`compile`,`-p`,`main`,`-complete`,`-importcfg`,`/cfg`,`-o`,`/main.a`,`-pack`,...Object.keys(i).map(e=>`/`+e)],``,a);return o.code||(o=await K(r.link,[`link`,`-importcfg`,`/cfg`,`-s`,`-w`,`-buildmode=exe`,`-o`,`/a.wasm`,`/main.a`],``,a)).code?{err:o.out||o.crash}:{mod:await WebAssembly.compile(a.get(`a.wasm`).data)}});return{async run(e){let t=await n(JSON.stringify(ue(e.code,e.tests,e.problem?.sig)));if(!t.mod){let e=/\/?main\.go:(\d+):\d+: ([^\n]*(?:\n\t[^\n]*)*)/.exec(t.err),n=/could not import ([\w/.]+)/.exec(t.err);return{stdout:``,checks:[],ms:0,error:{kind:`compile`,message:n?`Package "${n[1]}" isn't included here. The standard packages used in these lessons are.`:e?e[2]:`The tests could not use your code: ${t.err.slice(0,500)}`,line:e?+e[1]:void 0}}}let r=V(),i=await K(t.mod,[`a`],e.problem?`${e.problem.cases.length}
${L(e.problem.sig,e.problem.cases)}`:``),a=i.code?i.out.search(/^(panic:|fatal error:)/m):-1,o=q(a>=0?i.out.slice(0,a):i.out,e,V()-r);if(a>=0){let e=i.out.slice(a),t=/\/main\.go:(\d+)/.exec(e);o.error={kind:`runtime`,message:e.split(`
`).slice(0,2).join(`
`).trim(),line:t?+t[1]:void 0}}else(i.crash||i.code)&&(o.error={kind:`runtime`,message:i.crash??`The program exited with code ${i.code}.`});return o}}}const ct=new URL(
/* @vite-ignore */
self.name||`./`,self.location.href).href,Y=e=>new URL(`tc/${e}`,ct).href,X=(e,t)=>self.postMessage({t:`progress`,msg:e,frac:t});async function Z(e,t){let n=await fetch(e);if(!n.ok||!n.body)throw Error(`Couldn't download ${t}. Check your connection and try again.`);let r=+(n.headers.get(`content-length`)??0),i=[],a=0;for(let e=n.body.getReader();;){let{done:n,value:o}=await e.read();if(n)break;i.push(o),a+=o.length,X(`Getting ${t}, first time only`,r?Math.min(1,a/r):void 0)}let o=new Blob(i),s=new Uint8Array(await o.slice(0,2).arrayBuffer());return new Uint8Array(await(s[0]===31&&s[1]===139?new Response(o.stream().pipeThrough(new DecompressionStream(`gzip`))).arrayBuffer():o.arrayBuffer()))}const Q={progress:X,async pyodide(){for(let e of[`pyodide.asm.wasm`,`python_stdlib.zip`])await Z(Y(`py/${e}`),`Python`);return(await import(
/* @vite-ignore */
Y(`py/pyodide.mjs`))).loadPyodide({indexURL:Y(`py/`)})},async sql(){return X(`Getting the database, first time only`),(0,(await import(`./sql-wasm-browser-DleSk1OS.js`).then(e=>/* @__PURE__ */ c(e.default,1))).default)({locateFile:()=>Y(`sql/sql-wasm.wasm`)})},async ts(){X(`Getting the TypeScript checker, first time only`);let[e,t]=await Promise.all([import(`./typescript-Cwjxak4D.js`).then(e=>/* @__PURE__ */ c(e.default,1)),fetch(Y(`ts/libs.json`)).then(e=>e.json())]);return{ts:e.default??e,libs:t}},async clang(){let e=self.fetch.bind(self);return self.fetch=async(t,n)=>{let r=String(t instanceof Request?t.url:t);return/\/tc\/cpp\/.*(\.tar|core\.wasm)$/.test(r)?new Response(await Z(r+`.gz`,`the C++ compiler`),{headers:{"content-type":r.endsWith(`.wasm`)?`application/wasm`:`application/x-tar`}}):e(t,n)},import(
/* @vite-ignore */
Y(`cpp/bundle.js`))},async go(){let e=await fetch(Y(`go/pkgs.json`)).then(e=>e.json()),t=await Z(Y(`go/pkgs.bin.gz`),`Go's standard library`),n=/* @__PURE__ */ new Map,r=0;for(let i of e)n.set(i.path,t.subarray(r,r+i.size)),r+=i.size;let i=await WebAssembly.compile(await Z(Y(`go/link.wasm.gz`),`the Go linker`));return{compile:await WebAssembly.compile(await Z(Y(`go/compile.wasm.gz`),`the Go compiler`)),link:i,pkgs:n}}},$=e=>async()=>{let t=await e();return self.postMessage({t:`progress`,msg:`Running`,run:!0}),t},lt=function(e){return{py:tt(e),js:{run:e=>W(e.code,e)},ts:rt(e),sql:it(e),go:st(e),cpp:ot(e)}}({progress:(e,t)=>self.postMessage({t:`progress`,msg:e,frac:t,run:!0}),pyodide:$(Q.pyodide),sql:$(Q.sql),ts:$(Q.ts),clang:$(Q.clang),go:$(Q.go)});self.onmessage=async e=>{let{id:t,req:n}=e.data;try{let e=await lt[n.lang].run(n);self.postMessage({t:`done`,id:t,r:e})}catch(e){self.postMessage({t:`done`,id:t,r:{stdout:``,checks:[],ms:0,error:{kind:`internal`,message:/fetch|import|network|load/i.test(String(e.message))?`The tools for this language couldn't be downloaded. Check your connection, then run it again.`:String(e.message??e)}}})}},self.postMessage({t:`ready`});export{l as n,c as r,o as t};