// Direct imports use the authoring rig. The store build replaces this
// module with literal clips from series/tools/poses.mjs.
export const tracks=typeof __EIGO_POSES__==='undefined'?null:__EIGO_POSES__;
