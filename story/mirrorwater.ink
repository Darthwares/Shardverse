-> END

=== toll ===
Every house on this hill has a little brass hook by the door. Look at mine. This morning somebody hung my brother's wet coat on it. He's been dead twelve years. # sera
+ [Who brought the coat?] -> pockets
+ [Did he leave a message?] -> roadSix

=== pockets ===
Nobody saw. I emptied the pockets over the sink. Six handfuls of lake water, and this dry scrap of music. He used to whistle it on the ferry. # sera
+ [Let me see the music.] -> roadSix

=== roadSix ===
He drew six bells on the back. Three of them cracked last night. Find the glass below the grove. Take it to Torren. He and my brother rowed together. # sera
+ [Accept · The Boatman's Coat] -> accepted
+ [I need a moment.] -> END

=== accepted ===
Wrap each piece in cloth. Even a little splinter remembers the sound of drowning. # sera # gather
-> END

=== waitingSix ===
Read the marks inside the glass. Each family put its trade on a bell so the children could tell them apart. # sera
-> END

=== coatHome ===
I heard the bells stop. Did he say anything? # sera
+ [He wanted you to have the coat. Complete quest.] -> thanksQuiet

=== coatSong ===
Listen. The high part. I used to have to stand on a chair to sing it with him. # sera
+ [He left that part for you. Complete quest.] -> thanks

=== thanks ===
You've brought his voice back to the grove. Tonight, for the first time in years, I think I shall sleep. # sera # finish
-> END

=== thanksQuiet ===
I was afraid I'd forget the sound of him. I remember now. He used to whistle through the gap in his teeth. # sera # finish
-> END

=== home ===
I keep a place for him at the table. Stay awhile if you like. I could use the company. # sera
-> END

=== scoutSix ===
My hands are no good with glass anymore. Find all three pieces and I'll show you how they fit. # torren
-> END

=== confession ===
Turn them over. Hearth. Loom. Tide. When the flood came, each bell called a different street down to the boat. I cut the rope before we got to Crown. # torren
+ [Why leave the royal street behind?] -> flood
+ [Where are the other three pieces?] -> sentries

=== flood ===
The water was up to my belt. There were forty children in the boat and the king was waving us away. You'd think I'd remember his face. All I see is his sleeve. # torren
+ [What happened to the watch?] -> sentries

=== sentries ===
Edda, Fenn and Orris still stand their posts. Break the curse on each of them and take the glass they drop. Show all six pieces to the queen. # torren
+ [Complete · The Boatman's Coat and accept The Unrelieved] -> battle
+ [I'll return when I'm ready.] -> END

=== battle ===
Take this mantle. And if the watch should call your name, don't answer. # torren # hunt
-> END

=== guard ===
Watch the ground for violet light. Step clear before the curse takes hold. A well-timed ward will keep you alive. # torren
-> END

=== witness ===
You know what happened at the water now. Let no one tell you we lost a king for nothing. We brought home forty children. # torren
-> END

=== glassQueen ===
Six streets. Six bells. I have spent twelve years trying to remember which one my husband rang himself. # ilyra
+ [What was he like?] -> king
+ [How can we find out?] -> cradle

=== king ===
Oren. He hated his crown, and he burned every loaf he baked. I had almost forgotten that about him. # ilyra
+ [Would he have known the boatman's tune?] -> cradle

=== cradle ===
I taught him the words. Warm the house, pick the fruit, weave the sail. Light the way, cross the water, lay the crown down. Ring the six in that order and the keeper will wake. # ilyra
+ [Complete · The Unrelieved and accept A Song for Six Streets] -> awaken
+ [I must prepare.] -> END

=== awaken ===
Set the glass into the bells along the shore. If a note rings false, try that verse again. # ilyra # summon
-> END

=== echo ===
The lake remembers every name. It will not give them back until the keeper is free. # ilyra
-> END

=== verdict ===
It was Crown. He rang it after the boat was gone so no one would die thinking we'd forgotten them. We can hear them every dusk if we leave the glass in place. But he must stay to ring it. # ilyra
+ [Keep the evening song. Let Oren stand watch.] -> ring
+ [Sink the glass. Release Oren and the boatman.] -> silence

=== ring ===
There. Beneath the choir. He is laughing. Take my crown, keeper of the evening song. Tell Sera to listen. # ilyra # ring
-> END

=== silence ===
The waiting is over. Let the reeds grow where the road once ran. Take my crown, and tell Sera she is free. # ilyra # silence
-> END

=== memory ===
There is a comfort in a shore that changes. The water was never meant to be a mirror forever. # ilyra
-> END

=== seventh ===
Count the bells again. Six. That seventh sound was a boy in a wet coat, whistling to keep forty children quiet. I borrowed his voice when the lake took mine. # keeper
+ [Oren? Where is the boatman now?] -> farewell
+ [I'll break the spell. Face the Last Keeper.] -> duel

=== farewell ===
At the door of his sister's house. He says she can keep the coat. Now, if you want me to let go of this rope, you'll have to prise it from my hands. # keeper
+ [Accept · The Seventh Sound] -> duel

=== duel ===
Then hear the last toll of the Hollow Watch! # keeper # duel
-> END

=== inn ===
The inn's been too quiet since the white hart vanished. Find the stag, the doe, and the grey wolf on the grove road. Walk gently. Leave them as you found them. # brin
+ [Accept · Tracks in the Heather] -> track
+ [Why the white hart?] -> hart

=== hart ===
The little ones think he carries a star between his antlers. I thought so too, once. Perhaps I still do. # brin
+ [I'll look for them.] -> track
+ [Maybe another evening.] -> END

=== track ===
Start by the grove. Follow the tracks toward Mirrorwater, then come back to my fire. # brin # track
-> END

=== forest ===
Keep the path to your left as you leave the inn. Approach slowly and take a moment to study each animal. # brin
-> END

=== returnInn ===
All three? Then the forest still has its guardians. Take these boots. They served me well when I was a scout. # brin # boots
-> END

=== hearth ===
There's stew in the pot and a dry cloak by the fire. Tell me what the road has shown you. # brin
-> END

=== patrol ===
The northern arch is clear. If the rain catches you, there's a dry patch beneath the oldest roots. # patrol
-> END

=== wild ===
I saw wings above the west ridge. Bigger than the roof of this hall. I hope the old stories are wrong. # patrol
-> END

=== traveller ===
The boatman always took the long way home. Said the lights in the water were worth the extra mile. # patrol
-> END

=== letter ===
Look at this passenger list. Forty names, all in the same hand. Someone left it folded under my door. # linn
+ [Whose hand?] -> handwriting
+ [Where should I take it?] -> route

=== handwriting ===
Mine. Only I was seven when the boat went down, and I could barely write my name. # linn
+ [There must be someone who remembers.] -> route

=== route ===
Ask the courier outside Northwind Lodge. She counts every soul that crosses the pass. # linn
+ [Accept · The Forty Names] -> dispatch
+ [Let me think about it.] -> END

=== dispatch ===
Keep it dry. The ink runs when it hears the lake. # linn # dispatch
-> END

=== sent ===
Take it north to the lodge, then follow the road west to Amber Hall. # linn
-> END

=== lodge ===
I know that paper. The children made a book together at Amber Hall. Our scout there still has the binding. # mira
+ [I'll take the list to Amber Hall.] -> stamp

=== stamp ===
Tell him the little girl who counted stars still counts them. Every night. # mira # stamp
-> END

=== amber ===
Here's the book. We promised to send it round once the last of us could write. There was one page missing. # patrol
+ [Was the little one at the inn the last to learn?] -> seal

=== seal ===
The first. She taught the rest of us by tracing our names over hers. Take the book back to her. # patrol # seal
-> END

=== returnLetter ===
Forty names. I thought I'd forgotten them all. Give me a moment. I'd like to read them aloud. # linn
+ [I'll stay and listen.] -> deliver

=== deliver ===
Take this cloak. We stitched a star inside for each of us. Now I know who the stars belong to. # linn # deliver
-> END

=== afterLetter ===
I've started a school by the fire. First lesson tomorrow. Bring your own chalk. # linn
-> END

=== post ===
The mountains have their own mail service. We call it the wind. # mira
-> END
