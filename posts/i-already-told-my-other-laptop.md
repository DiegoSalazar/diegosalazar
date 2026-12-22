# I already told my other laptop

I got a new MacBook and had to explain my projects to my coding agents all over again. Which is pretty funny considering I’d just spent a bunch of time explaining them to my other MacBook.

I can clone a repo in a few seconds. I have setup scripts. I can install dependencies and run the tests. The part I’m missing is usually something like, “We tried that already. Here’s why we decided against it.”

That’s the problem I built [AiSyncing](https://github.com/DiegoSalazar/AiSyncing) to solve.

I use two laptops and three agent harnesses. By harness I mean the software around the model that lets it read files, run commands, and remember things between sessions. Each one has its own way of storing that stuff. I’d like to be able to switch laptops without having to care where each tool put it.

## What actually needs to move?

Say I’m working on a project and I tell an agent three things.

- Use TypeScript for the examples.
- We’re keeping the old parser around until the import tests pass.
- The test server is running on port 3012.

I’d like to keep the first one. The second one is useful to everybody working on that project, so I’d rather put it in the repo, next to the code or the tests. The third one is probably wrong by the time I get upstairs.

Now imagine all three are in the same file.

That’s why I’m more interested in what gets restored than how fast I can copy a directory. If a tool remembers the port number and forgets why we kept the parser, I still have to explain the project. And now I get to debug a connection error too.

## The part I’m still thinking about

Backing up one laptop is fairly straightforward. Two-way sync gets interesting as soon as I use both laptops before either one has synced.

Suppose I remove a project instruction on one machine and add an unrelated instruction to the same file on the other. Which version wins?

If I take the newest file, I either lose the new instruction or bring back the one I deleted. Concatenating both files does the latter with extra steps.

What I want is a common starting point. If only one side changed, I can use that change. If both sides changed, I want to see what’s different before anything gets overwritten. And I want a way to undo it. That’s how I’d approach two-way sync. I’m still working through it.

Today, carrying the memory and configuration over saves me about two to five minutes per switch. That’s my own time, measured in how long it takes me to get back to work.

I’ll take the time savings. Mostly I’d just like to stop having the same conversation twice.
