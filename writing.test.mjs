import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdirSync, mkdtempSync, rmSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { build, digest, parse } from './writing.mjs';

const text='# Sample & test\n\nRead <this> & that.\n\n## Notes\n\n[Sample](https://example.org)\n\n- One\n- Two';
const record={slug:'sample',date:'2026-01-03',sha256:digest(text)};
function fixture(t) {
  const root=mkdtempSync(join(tmpdir(),'writing-test-'));
  t.after(()=>rmSync(root,{recursive:true,force:true}));
  mkdirSync(join(root,'posts'));
  const put=(name,s)=>writeFileSync(join(root,name),s);
  put('writing.css',''); put('posts/sample.md',text);
  return {put,read:f=>readFileSync(join(root,'dist',f),'utf8'),
    exists:f=>existsSync(join(root,'dist',f)),
    run:entries=>{put('writing.json',JSON.stringify(entries));build(root)}};
}
test('unlisted posts are invisible on every surface, including after rebuilding',t=>{
  const f=fixture(t);
  f.run([record]);
  assert.match(f.read('writing/sample/index.html'),/Read &lt;this&gt; &amp; that/);
  assert.match(f.read('writing/feed.xml'),/Sample &amp; test/);
  f.run([]);
  assert.ok(!f.exists('writing/sample/index.html'));
  for (const file of ['writing/index.html','writing/feed.xml','sitemap.xml']) assert.doesNotMatch(f.read(file),/sample/i);
});
test('block every change to the approved bytes',t=>{
  const f=fixture(t);
  f.put('posts/sample.md',text+'!');
  assert.throws(()=>f.run([record]),/differs/);
});
test('reject malformed manifests',t=>{
  const f=fixture(t);
  assert.throws(()=>f.run([record,record]),/duplicate/);
  assert.throws(()=>f.run([{...record,slug:'../sample'}]),/Invalid/);
  assert.throws(()=>f.run([{...record,date:'2026-02-30'}]),/Invalid/);
  assert.throws(()=>f.run([{...record,sha256:undefined}]),/differs/);
});
test('escape raw HTML and ignore unsafe links',()=>{
  const body=parse('# T\n\nSample\n\n<script>bad()</script> [x](javascript:bad)').body;
  assert.doesNotMatch(body,/<script|href=/);
});
