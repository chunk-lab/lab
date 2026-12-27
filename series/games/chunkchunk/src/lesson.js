/* レッスン（話す・書く＝make.js、読む・聞く＝story.js）の入口。文章が多いので app.js には入れず、今スラ！を開いたときに g/chunkchunk/lesson.js として読む */
import { createMake } from './make.js';
import { createStory } from './story.js';
window.__CCLESSON = { createMake, createStory };
