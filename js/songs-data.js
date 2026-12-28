/* ABIDE Worship — Default Worship Songs & Service Types (Pure JavaScript) */
(function (global) {
  'use strict';

  var SERVICE_TYPES = [
    'Morning Worship',
    'Afternoon Service',
    'Evening Service',
    'Midweek Prayer',
    'Youth Service',
    'Special Event',
  ];

  function buildSection(id, name, type, rawText) {
    var transposer = global.SanctuaryTransposer;
    var lines = rawText.split('\n').map(function (line) {
      return transposer ? transposer.parseChordsAndLyrics(line) : { lyrics: line, chords: [] };
    });

    return {
      id: id,
      name: name,
      type: type,
      rawText: rawText.trim(),
      lines: lines,
    };
  }

  var DEFAULT_SONGS = [
    {
      id: 'song-way-maker',
      title: 'Way Maker',
      artist: 'Sinach / Bethel Music',
      ccli: '7115744',
      copyright: '© 2016 Integrity Music Europe',
      defaultKey: 'E',
      tempo: 68,
      timeSignature: '4/4',
      themes: ['Praise', 'Faith', 'Gods Faithfulness', 'Miracles'],
      sequence: ['Verse 1', 'Chorus', 'Verse 2', 'Chorus', 'Bridge', 'Chorus'],
      notes: 'Keep dynamic light on Verse 1, build powerfully on Bridge.',
      createdAt: 1710000000000,
      updatedAt: 1710000000000,
      sections: [
        buildSection(
          'wm-v1',
          'Verse 1',
          'verse',
          '[E] You are here, moving in our [B] midst\n[C#m7] I worship You, [A2] I worship You\n[E] You are here, working in this [B] place\n[C#m7] I worship You, [A2] I worship You'
        ),
        buildSection(
          'wm-ch',
          'Chorus',
          'chorus',
          '[E] Way maker, miracle worker, [B] promise keeper\nLight in the darkness, [C#m7] my God, that is who You [A2] are\n[E] Way maker, miracle worker, [B] promise keeper\nLight in the darkness, [C#m7] my God, that is who You [A2] are'
        ),
        buildSection(
          'wm-v2',
          'Verse 2',
          'verse',
          '[E] You are here, touching every [B] heart\n[C#m7] I worship You, [A2] I worship You\n[E] You are here, healing every [B] life\n[C#m7] I worship You, [A2] I worship You'
        ),
        buildSection(
          'wm-br',
          'Bridge',
          'bridge',
          "[E] Even when I don't see it, You're working\n[B] Even when I don't feel it, You're working\n[C#m7] You never stop, You never stop working\n[A2] You never stop, You never stop working"
        ),
      ],
    },
    {
      id: 'song-goodness-of-god',
      title: 'Goodness of God',
      artist: 'Jenn Johnson / Bethel Music',
      ccli: '7117726',
      copyright: '© 2018 SHOUT! Music Publishing / Bethel Music',
      defaultKey: 'Ab',
      tempo: 70,
      timeSignature: '4/4',
      themes: ['Gods Love', 'Faithfulness', 'Adoration', 'Grace'],
      sequence: ['Verse 1', 'Chorus', 'Verse 2', 'Chorus', 'Bridge', 'Chorus', 'Outro'],
      notes: 'Acoustic guitar and gentle piano intro.',
      createdAt: 1710000001000,
      updatedAt: 1710000001000,
      sections: [
        buildSection(
          'gog-v1',
          'Verse 1',
          'verse',
          "[Ab] I love You, Lord, for Your [Db] mercy never [Ab] fails me\n[Eb/G] All my [Fm7] days, I've been [Db] held in Your [Eb] hands\nFrom the moment that I [Fm7] wake up until I [Db] lay my [Ab] head\n[Eb/G] Oh, I will [Fm7] sing of the [Db] goodness [Eb] of [Ab] God"
        ),
        buildSection(
          'gog-ch',
          'Chorus',
          'chorus',
          '[Db] All my life You have been [Ab] faithful\n[Db] All my life You have been so, [Ab] so [Eb] good\n[Db] With every breath that I am [Ab] able [Eb/G] [Fm7]\nOh, I will [Db] sing of the [Eb] goodness of [Ab] God'
        ),
        buildSection(
          'gog-v2',
          'Verse 2',
          'verse',
          "[Ab] I love Your voice, You have [Db] led me through the [Ab] fire\n[Eb/G] In the darkest [Fm7] night, You are [Db] close like no [Eb] other\nI've known You as a [Fm7] Father, I've known You as a [Db] [Ab] Friend\n[Eb/G] And I have [Fm7] lived in the [Db] goodness [Eb] of [Ab] God"
        ),
        buildSection(
          'gog-br',
          'Bridge',
          'bridge',
          "[Ab/C] Your goodness is [Db] running after, it's [Eb] running after [Ab] me\n[Ab/C] Your goodness is [Db] running after, it's [Eb] running after [Ab] me\nWith my [Ab/C] life laid down, I'm [Db] surrendered now, I [Eb] give You every-[Fm7]-thing\n'Cause Your [Ab/C] goodness is [Db] running after, it's [Eb] running after [Ab] me"
        ),
        buildSection(
          'gog-out',
          'Outro',
          'outro',
          '[Db] Oh, I will [Eb] sing of the goodness of [Ab] God'
        ),
      ],
    },
    {
      id: 'song-10000-reasons',
      title: '10,000 Reasons (Bless the Lord)',
      artist: 'Matt Redman',
      ccli: '6016350',
      copyright: '© 2011 Thankyou Music / Said And Done Music',
      defaultKey: 'G',
      tempo: 73,
      timeSignature: '4/4',
      themes: ['Praise', 'Adoration', 'Morning', 'Worship'],
      sequence: ['Chorus', 'Verse 1', 'Chorus', 'Verse 2', 'Chorus', 'Verse 3', 'Chorus'],
      notes: 'Start directly with the Chorus.',
      createdAt: 1710000002000,
      updatedAt: 1710000002000,
      sections: [
        buildSection(
          '10k-ch',
          'Chorus',
          'chorus',
          "Bless the [C] Lord, O my [G] soul, [D/F#] O my [Em] soul\n[C] Worship His [G] holy [D] name\nSing like [C] never be-[Em]-fore, [C] [D] O my [Em] soul\nI'll [C] worship Your [D] holy [G] name"
        ),
        buildSection(
          '10k-v1',
          'Verse 1',
          'verse',
          "The [C] sun comes [G] up, it's a [D] new day [Em] dawning\n[C] It's time to [G] sing Your [D] song a-[Em]-gain\n[C] Whatever may [G] pass and what-[D]-ever lies be-[Em]-fore me\n[C2] Let me be [G] singing when the [D] evening [G] comes"
        ),
        buildSection(
          '10k-v2',
          'Verse 2',
          'verse',
          "You're [C] rich in [G] love and You're [D] slow to [Em] anger\nYour [C] name is [G] great and Your [D] heart is [Em] kind\nFor [C] all Your [G] goodness, I will [D] keep on [Em] singing\n[C2] Ten thousand [G] reasons for my [D] heart to [G] find"
        ),
        buildSection(
          '10k-v3',
          'Verse 3',
          'verse',
          'And [C] on that [G] day when my [D] strength is [Em] failing\nThe [C] end draws [G] near and my [D] time has [Em] come\n[C] Still my [G] soul will sing Your [D] praise un-[Em]-ending\n[C2] Ten thousand [G] years and then for-[D]-ever-[G]-more'
        ),
      ],
    },
    {
      id: 'song-amazing-grace',
      title: 'Amazing Grace (My Chains Are Gone)',
      artist: 'Chris Tomlin / John Newton',
      ccli: '4768151',
      copyright: '© 2006 worshiptogether.com songs / sixsteps Music',
      defaultKey: 'G',
      tempo: 65,
      timeSignature: '4/4',
      themes: ['Grace', 'Salvation', 'Cross', 'Freedom'],
      sequence: ['Verse 1', 'Verse 2', 'Chorus', 'Verse 3', 'Chorus', 'Verse 4'],
      notes: 'Gentle acoustic arrangement.',
      createdAt: 1710000003000,
      updatedAt: 1710000003000,
      sections: [
        buildSection(
          'ag-v1',
          'Verse 1',
          'verse',
          "A-[G]-mazing grace, how [C/G] sweet the [G] sound\nThat saved a [D/F#] wretch like [Em7] me\nI [G/B] once was [C] lost, but [G/B] now I'm [Em7] found\nWas [G/D] blind, but [D] now I [G] see"
        ),
        buildSection(
          'ag-v2',
          'Verse 2',
          'verse',
          "'Twas [G] grace that taught my [C/G] heart to [G] fear\nAnd grace my [D/F#] fears re-[Em7]-lieved\nHow [G/B] precious [C] did that [G/B] grace ap-[Em7]-pear\nThe [G/D] hour I [D] first be-[G]-lieved"
        ),
        buildSection(
          'ag-ch',
          'Chorus',
          'chorus',
          "My chains are [C] gone, I've been set [G/B] free\nMy God, my [C/E] Savior has ransomed [G/D] me\nAnd like a [C] flood His mercy [G/B] reigns\nUnending [Am7] love, [D7] amazing [G] grace"
        ),
        buildSection(
          'ag-v3',
          'Verse 3',
          'verse',
          'The [G] Lord has promised [C/G] good to [G] me\nHis word my [D/F#] hope se-[Em7]-cures\nHe [G/B] will my [C] shield and [G/B] portion [Em7] be\nAs [G/D] long as [D] life en-[G]-dures'
        ),
        buildSection(
          'ag-v4',
          'Verse 4',
          'verse',
          'The [G] earth shall soon dis-[C/G]-solve like [G] snow\nThe sun for-[D/F#]-bear to [Em7] shine\nBut [G/B] God who [C] called me [G/B] here be-[Em7]-low\nWill [G/D] be for-[D]-ever [G] mine'
        ),
      ],
    },
    {
      id: 'song-how-great-is-our-god',
      title: 'How Great Is Our God',
      artist: 'Chris Tomlin',
      ccli: '4348399',
      copyright: '© 2004 worshiptogether.com songs',
      defaultKey: 'G',
      tempo: 78,
      timeSignature: '4/4',
      themes: ['Greatness of God', 'Majesty', 'Praise', 'Trinity'],
      sequence: ['Verse 1', 'Chorus', 'Verse 2', 'Chorus', 'Bridge', 'Chorus'],
      notes: 'Epic build on chorus and bridge.',
      createdAt: 1710000004000,
      updatedAt: 1710000004000,
      sections: [
        buildSection(
          'hg-v1',
          'Verse 1',
          'verse',
          'The [G] splendor of the King, [Em7] clothed in majesty\nLet all the earth re-[C2]-joice, all the earth rejoice\nHe [G] wraps Himself in light, and [Em7] darkness tries to hide\nAnd trembles at His [C2] voice, and trembles at His voice'
        ),
        buildSection(
          'hg-ch',
          'Chorus',
          'chorus',
          'How [G] great is our God, [D/F#] sing with me\nHow [Em7] great is our God, and all will see\nHow [C] great, how [D] great is our [G] God'
        ),
        buildSection(
          'hg-v2',
          'Verse 2',
          'verse',
          'And [G] age to age He stands, and [Em7] time is in His hands\nBeginning and the [C2] End, Beginning and the End\nThe [G] Godhead Three in One, [Em7] Father Spirit Son\nThe Lion and the [C2] Lamb, the Lion and the Lamb'
        ),
        buildSection(
          'hg-br',
          'Bridge',
          'bridge',
          '[G] Name above all names, [Em7] worthy of all praise\nMy [C] heart will sing, how [D] great is our [G] God'
        ),
      ],
    },
    {
      id: 'song-build-my-life',
      title: 'Build My Life',
      artist: 'Pat Barrett / Housefires',
      ccli: '7070345',
      copyright: '© 2016 Capitol CMG Genesis',
      defaultKey: 'G',
      tempo: 68,
      timeSignature: '4/4',
      themes: ['Consecration', 'Foundations', 'Surrender', 'Love'],
      sequence: ['Verse 1', 'Verse 2', 'Chorus', 'Verse 2', 'Chorus', 'Bridge', 'Chorus'],
      notes: 'Warm, steady acoustic groove.',
      createdAt: 1710000005000,
      updatedAt: 1710000005000,
      sections: [
        buildSection(
          'bml-v1',
          'Verse 1',
          'verse',
          '[G] Worthy of every [C] song we could ever sing\n[G/B] Worthy of all the [C] praise we could ever bring\n[G] Worthy of every [C] breath we could ever breathe\nWe live for [G/B] You [C]'
        ),
        buildSection(
          'bml-v2',
          'Verse 2',
          'verse',
          '[G] Jesus, the name a-[C]-bove every other name\n[G/B] Jesus, the only [C] one who could ever save\n[G] Worthy of every [C] breath we could ever breathe\nWe live for [G/B] You, we live for [C] You'
        ),
        buildSection(
          'bml-ch',
          'Chorus',
          'chorus',
          '[C] Holy, there is no one [Am7] like You\nThere is none be-[G]-side You, open up my [Em7] eyes in wonder\n[C] Show me who You are and [Am7] fill me with Your heart\nAnd [G] lead me in Your love to [Em7] those around me'
        ),
        buildSection(
          'bml-br',
          'Bridge',
          'bridge',
          '[C] I will build my life upon Your [D] love, it is a [Em7] firm foundation\n[C] I will put my trust in You a-[D]-lone, and I will [Em7] not be shaken'
        ),
      ],
    },
    {
      id: 'song-living-hope',
      title: 'Living Hope',
      artist: 'Phil Wickham',
      ccli: '7106807',
      copyright: '© 2017 Phil Wickham Music / Simply Global Songs',
      defaultKey: 'Eb',
      tempo: 71,
      timeSignature: '4/4',
      themes: ['Resurrection', 'Easter', 'Grace', 'Cross', 'Salvation'],
      sequence: ['Verse 1', 'Verse 2', 'Chorus', 'Verse 3', 'Chorus'],
      notes: 'Grand anthem of Christ victorious over the grave.',
      createdAt: 1710000006000,
      updatedAt: 1710000006000,
      sections: [
        buildSection(
          'lh-v1',
          'Verse 1',
          'verse',
          'How [Eb] great the chasm that [Bb] lay between us\nHow [Ab] high the mountain [Fm7] I could not [Eb] climb\nIn desperation, I [Bb] turned to heaven\nAnd [Ab] spoke Your name in-[Bb]-to the [Eb] night\nThen through the darkness, Your [Ab] loving-kindness\nTore [Eb] through the shadows [Cm7] and into my [Bb] soul\nThe work is finished, the [Ab] end is written\n[Eb] Jesus Christ, my [Bb] living [Eb] hope'
        ),
        buildSection(
          'lh-ch',
          'Chorus',
          'chorus',
          "Halle-[Ab]-lujah, [Eb] praise the One who set me [Bb] free!\nHalle-[Ab]-lujah, [Eb] death has lost its grip on [Bb] me!\nYou have [Ab] broken every chain, there's sal-[Eb]-vation in Your [Bb] name\n[Cm7] Jesus Christ, my [Bb] living [Eb] hope!"
        ),
        buildSection(
          'lh-v2',
          'Verse 2',
          'verse',
          "Who [Eb] could imagine so [Bb] great a mercy?\nWhat [Ab] heart could fathom such [Fm7] boundless [Eb] grace?\nThe God of ages stepped [Bb] down from glory\nTo [Ab] wear my sin and [Bb] bear my [Eb] shame\nThe cross has spoken, I [Ab] am forgiven\nThe [Eb] King of kings calls [Cm7] me His [Bb] own\nBeautiful Savior, I'm [Ab] Yours forever\n[Eb] Jesus Christ, my [Bb] living [Eb] hope"
        ),
        buildSection(
          'lh-v3',
          'Verse 3',
          'verse',
          'Then [Eb] came the morning that [Bb] sealed the promise\nYour [Ab] buried body be-[Fm7]-gan to [Eb] breathe\nOut of the silence, the [Bb] Roaring Lion\nDe-[Ab]-clared the grave has no [Bb] claim on [Eb] me!\nJesus, Yours is the [Bb] victo-[Eb]-ry!'
        ),
      ],
    },
    {
      id: 'song-what-a-beautiful-name',
      title: 'What a Beautiful Name',
      artist: 'Hillsong Worship',
      ccli: '7068424',
      copyright: '© 2016 Hillsong Music Publishing',
      defaultKey: 'D',
      tempo: 68,
      timeSignature: '4/4',
      themes: ['Name of Jesus', 'Praise', 'Majesty', 'Power'],
      sequence: ['Verse 1', 'Chorus 1', 'Verse 2', 'Chorus 1', 'Bridge', 'Chorus 1'],
      notes: 'Powerhouse song on the unmatched authority of Jesus.',
      createdAt: 1710000007000,
      updatedAt: 1710000007000,
      sections: [
        buildSection(
          'wbn-v1',
          'Verse 1',
          'verse',
          '[D] You were the Word at the beginning\nOne with [G/D] God the Lord Most [A/D] High\n[Bm7] Your hidden glory [A/C#] in creation\n[D] Now revealed in [G] You our [A] Christ'
        ),
        buildSection(
          'wbn-ch1',
          'Chorus 1',
          'chorus',
          'What a beautiful Name it [D] is, what a beautiful Name it [A] is\nThe Name of [Bm7] Jesus [A] Christ my [G] King\nWhat a beautiful Name it [D/F#] is, nothing compares to [A] this\nWhat a beautiful Name it [Bm7] is, the [A] Name of [G] Jesus'
        ),
        buildSection(
          'wbn-v2',
          'Verse 2',
          'verse',
          "[D] You didn't want heaven without us\nSo Jesus, [G] You brought heaven [A] down\n[Bm7] My sin was great, Your [A/C#] love was greater\n[D] What could separate [G] us [A] now?"
        ),
        buildSection(
          'wbn-br',
          'Bridge',
          'bridge',
          'Death could not [G] hold You, the veil tore be-[A]-fore You\nYou silence the [Bm7] boast of sin and [F#m7] grave\nThe heavens are [G] roaring the praise of Your [A] glory\nFor You are raised [Bm7] to life a-[A]-gain\nYou have no [G] rival, You have no [A] equal\nNow and for-[Bm7]-ever God You [F#m7] reign\nYours is the [G] kingdom, Yours is the [A] glory\nYours is the [Bm7] Name above all [A] names'
        ),
      ],
    },
    {
      id: 'song-great-are-you-lord',
      title: 'Great Are You Lord',
      artist: 'All Sons & Daughters',
      ccli: '6460220',
      copyright: "© 2012 Open Hands Music / Integrity's Praise! Music",
      defaultKey: 'A',
      tempo: 72,
      timeSignature: '6/8',
      themes: ['Breath of Life', 'Adoration', 'Humility', 'Worship'],
      sequence: ['Verse', 'Chorus', 'Verse', 'Chorus', 'Bridge', 'Chorus'],
      notes: 'Flowing 6/8 meter. Drums drive the bridge.',
      createdAt: 1710000008000,
      updatedAt: 1710000008000,
      sections: [
        buildSection(
          'gayl-v',
          'Verse',
          'verse',
          'You give [D] life, You are [F#m7] love\nYou bring [E] light to the darkness\nYou give [D] hope, You re-[F#m7]-store\nEvery [E] heart that is broken\n[D] Great are You, [F#m7] [E] Lord'
        ),
        buildSection(
          'gayl-ch',
          'Chorus',
          'chorus',
          "It's Your [D] breath in our [F#m7] lungs\nSo we [E] pour out our praise, we pour out our praise\nIt's Your [D] breath in our [F#m7] lungs\nSo we [E] pour out our praise to You only"
        ),
        buildSection(
          'gayl-br',
          'Bridge',
          'bridge',
          'And [A] all the earth will shout Your praise\nOur [Asus] hearts will cry, these bones will sing\n[D2] Great are You, [A] Lord'
        ),
      ],
    },
    {
      id: 'song-holy-forever',
      title: 'Holy Forever',
      artist: 'Chris Tomlin / CeCe Winans',
      ccli: '7201044',
      copyright: '© 2022 Capitol CMG Paragon / S.D.G. Publishing',
      defaultKey: 'F',
      tempo: 72,
      timeSignature: '4/4',
      themes: ['Heavenly Worship', 'Holy', 'Eternal Praise', 'Angels'],
      sequence: ['Verse 1', 'Verse 2', 'Chorus', 'Bridge', 'Chorus'],
      notes: 'Modern church favorite. Strong vocal harmonies.',
      createdAt: 1710000009000,
      updatedAt: 1710000009000,
      sections: [
        buildSection(
          'hf-v1',
          'Verse 1',
          'verse',
          "A thousand [F] generations falling down in [Bb2] worship\nTo sing the song of [Dm7] ages to the [C] Lamb\nAnd all who've gone [F] before us and all who will [Bb2] believe\nWill sing the song of [Dm7] ages to the [C] Lamb"
        ),
        buildSection(
          'hf-ch',
          'Chorus',
          'chorus',
          'Your name is the [Bb2] highest, Your name is the [Dm7] greatest\nYour name stands a-[C]-bove them all\nAll thrones and do-[Bb2]-minions, all powers and po-[Dm7]-sitions\nYour name stands a-[C]-bove them all\nAnd the angels cry, [Bb2] holy [Dm7] [C]\nAll creation cries, [Bb2] holy [Dm7] [C]\nYou are lifted high, [Bb2] holy [Dm7] [C]\nHoly for-[F]-ever'
        ),
        buildSection(
          'hf-v2',
          'Verse 2',
          'verse',
          "If you've been for-[F]-given and if you've been re-[Bb2]-deemed\nSing the song for-[Dm7]-ever to the [C] Lamb\nIf you walk in [F] freedom and if you bear His [Bb2] name\nSing the song for-[Dm7]-ever to the [C] Lamb"
        ),
        buildSection(
          'hf-br',
          'Bridge',
          'bridge',
          'Hear Your people sing, [Bb2] holy [Dm7] [C]\nTo the King of kings, [Bb2] holy [Dm7] [C]\nYou will always be, [Bb2] holy [Dm7] [C]\nHoly for-[F]-ever'
        ),
      ],
    },
    {
      id: 'song-in-christ-alone',
      title: 'In Christ Alone',
      artist: 'Stuart Townend & Keith Getty',
      ccli: '3350395',
      copyright: '© 2001 Thankyou Music',
      defaultKey: 'D',
      tempo: 62,
      timeSignature: '3/4',
      themes: ['Creed', 'Assurance', 'Cross', 'Resurrection', 'Hymn'],
      sequence: ['Verse 1', 'Verse 2', 'Verse 3', 'Verse 4'],
      notes: 'Classic modern hymn with rich theological depth.',
      createdAt: 1710000010000,
      updatedAt: 1710000010000,
      sections: [
        buildSection(
          'ica-v1',
          'Verse 1',
          'verse',
          'In Christ a-[G]-lone my [D] hope is [G] found\n[A] He is my [D/F#] light, my [G] strength, my [D] song\nThis Corner-[G]-stone, this [D] solid [G] Ground\n[A] Firm through the [D/F#] fiercest [G] drought and [D] storm\nWhat heights of [D/F#] love, what [G] depths of [Bm] peace\nWhen fears are [D/F#] stilled, when [G] strivings [A] cease\nMy Comfor-[G]-ter, my [D] All in [G] All\n[A] Here in the [D/F#] love of [G] Christ I [D] stand'
        ),
        buildSection(
          'ica-v2',
          'Verse 2',
          'verse',
          "In Christ a-[G]-lone, who [D] took on [G] flesh\n[A] Fullness of [D/F#] God in [G] helpless [D] babe\nThis gift of [G] love and [D] righteous-[G]-ness\n[A] Scorned by the [D/F#] ones He [G] came to [D] save\n'Til on that [D/F#] cross as [G] Jesus [Bm] died\nThe wrath of [D/F#] God was [G] satis-[A]-fied\nFor every [G] sin on [D] Him was [G] laid\n[A] Here in the [D/F#] death of [G] Christ I [D] live"
        ),
        buildSection(
          'ica-v3',
          'Verse 3',
          'verse',
          "There in the [G] ground His [D] body [G] lay\n[A] Light of the [D/F#] world by [G] darkness [D] slain\nThen bursting [G] forth in [D] glorious [G] Day\n[A] Up from the [D/F#] grave He [G] rose a-[D]-gain!\nAnd as He [D/F#] stands in [G] victo-[Bm]-ry\nSin's curse has [D/F#] lost its [G] grip on [A] me\nFor I am [G] His and [D] He is [G] mine\n[A] Bought with the [D/F#] precious [G] blood of [D] Christ"
        ),
        buildSection(
          'ica-v4',
          'Verse 4',
          'verse',
          "No guilt in [G] life, no [D] fear in [G] death\n[A] This is the [D/F#] power of [G] Christ in [D] me\nFrom life's first [G] cry to [D] final [G] breath\n[A] Jesus com-[D/F#]-mands my [G] desti-[D]-ny\nNo power of [D/F#] hell, no [G] scheme of [Bm] man\nCan ever [D/F#] pluck me [G] from His [A] hand\n'Til He re-[G]-turns or [D] calls me [G] home\n[A] Here in the [D/F#] power of [G] Christ I'll [D] stand"
        ),
      ],
    },
    {
      id: 'song-king-of-kings',
      title: 'King of Kings',
      artist: 'Hillsong Worship',
      ccli: '7127647',
      copyright: '© 2019 Hillsong Music Publishing',
      defaultKey: 'D',
      tempo: 68,
      timeSignature: '4/4',
      themes: ['Gospel Story', 'Praise', 'Trinity', 'Redemption'],
      sequence: ['Verse 1', 'Verse 2', 'Chorus', 'Verse 3', 'Chorus'],
      notes: 'Walk through redemption history from manger to empty tomb.',
      createdAt: 1710000011000,
      updatedAt: 1710000011000,
      sections: [
        buildSection(
          'kok-v1',
          'Verse 1',
          'verse',
          "In the [D/F#] darkness, we were [G] waiting, without [A] hope, without [D] light\n'Til from [D/F#] heaven You came [G] running, there was [A] mercy in Your [D] eyes\nTo ful-[D/F#]-fil the law and [G] prophets, to a [A] virgin came the [D] Word\nFrom a [D/F#] throne of endless [G] glory to a [A] cradle in the [D] dirt"
        ),
        buildSection(
          'kok-ch',
          'Chorus',
          'chorus',
          '[D] Praise the Father, [G] praise the Son\n[Bm7] Praise the Spirit, [A] three in one\n[D] God of glory, [G] majesty\n[Bm7] Praise for-[G]-ever to the [A] King of [D] kings'
        ),
        buildSection(
          'kok-v2',
          'Verse 2',
          'verse',
          'To re-[D/F#]-veal the kingdom [G] coming and to [A] reconcile the [D] lost\nTo re-[D/F#]-deem the whole cre-[G]-ation, You did [A] not despise the [D] cross\nFor e-[D/F#]-ven in Your [G] suffering, You saw [A] to the other [D] side\nKnowing [D/F#] this was our sal-[G]-vation, Jesus [A] for our sake You [D] died'
        ),
        buildSection(
          'kok-v3',
          'Verse 3',
          'verse',
          "And the [Bm7] morning that You [G] rose, all of [A] heaven held its [D] breath\n'Til that [Bm7] stone was moved for [G] good, for the [A] Lamb had conquered [D] death\nAnd the [Bm7] dead rose from their [G] tombs, and the [A] angels stood in [D] awe\nFor the [Bm7] souls of all who'd [G] come to the [A] Father are re-[D]-stored"
        ),
      ],
    },
    {
      id: 'song-cornerstone',
      title: 'Cornerstone',
      artist: 'Hillsong Worship',
      ccli: '6158927',
      copyright: '© 2011 Hillsong Music Publishing',
      defaultKey: 'C',
      tempo: 71,
      timeSignature: '4/4',
      themes: ['Solid Rock', 'Foundation', 'Assurance', 'Grace'],
      sequence: ['Verse 1', 'Chorus', 'Verse 2', 'Chorus', 'Verse 3', 'Chorus'],
      notes: 'Firm, powerful church declaration.',
      createdAt: 1710000012000,
      updatedAt: 1710000012000,
      sections: [
        buildSection(
          'cs-v1',
          'Verse 1',
          'verse',
          "My [C] hope is built on nothing less\nThan [F] Jesus' blood and [G] righteousness\nI [Am] dare not trust the sweetest frame\nBut [F] wholly [G] trust in Jesus' [C] name"
        ),
        buildSection(
          'cs-ch',
          'Chorus',
          'chorus',
          "[F] Christ a-[Am]-lone, Corner-[G]-stone\n[C/E] Weak made [F] strong in the [Am] Savior's [G] love\n[C/E] Through the [F] storm, [Am] He is [G] Lord, Lord of [C] all"
        ),
        buildSection(
          'cs-v2',
          'Verse 2',
          'verse',
          'When [C] darkness seems to hide His face\nI [F] rest on His un-[G]-changing grace\nIn [Am] every high and stormy gale\nMy [F] anchor [G] holds within the [C] veil'
        ),
        buildSection(
          'cs-v3',
          'Verse 3',
          'verse',
          'When [C] He shall come with trumpet sound\nOh [F] may I then in [G] Him be found\n[Am] Dressed in His righteousness alone\nFault-[F]-less stand be-[G]-fore the [C] throne'
        ),
      ],
    },
    {
      id: 'song-how-great-thou-art',
      title: 'How Great Thou Art',
      artist: 'Carl Boberg / Stuart K. Hine',
      ccli: '14181',
      copyright: 'Public Domain / © 1953 Stuart K. Hine',
      defaultKey: 'Bb',
      tempo: 70,
      timeSignature: '4/4',
      themes: ['Traditional Hymn', 'Creation', 'Cross', 'Heaven', 'Majesty'],
      sequence: ['Verse 1', 'Chorus', 'Verse 3', 'Chorus', 'Verse 4', 'Chorus'],
      notes: 'Timeless hymn of adoration.',
      createdAt: 1710000013000,
      updatedAt: 1710000013000,
      sections: [
        buildSection(
          'hgta-v1',
          'Verse 1',
          'verse',
          'O Lord my [Bb] God, when I in awesome [Eb] wonder\nConsider [Bb] all the [F] worlds Thy hands have [Bb] made\nI see the [Bb] stars, I hear the rolling [Eb] thunder\nThy power through-[Bb]-out the [F] universe dis-[Bb]-played'
        ),
        buildSection(
          'hgta-ch',
          'Chorus',
          'chorus',
          'Then sings my [Bb] soul, my [Eb] Savior God to [Bb] Thee\nHow great Thou [Cm] art! [F] How great Thou [Bb] art!\nThen sings my [Bb] soul, my [Eb] Savior God to [Bb] Thee\nHow great Thou [Cm] art! [F] How great Thou [Bb] art!'
        ),
        buildSection(
          'hgta-v3',
          'Verse 3',
          'verse',
          'And when I [Bb] think that God, His Son not [Eb] sparing\nSent Him to [Bb] die, I [F] scarce can take it [Bb] in\nThat on the [Bb] cross, my burden gladly [Eb] bearing\nHe bled and [Bb] died to [F] take away my [Bb] sin'
        ),
        buildSection(
          'hgta-v4',
          'Verse 4',
          'verse',
          'When Christ shall [Bb] come with shout of accla-[Eb]-mation\nAnd take me [Bb] home, what [F] joy shall fill my [Bb] heart!\nThen I shall [Bb] bow in humble adora-[Eb]-tion\nAnd there pro-[Bb]-claim, "My [F] God, how great Thou [Bb] art!"'
        ),
      ],
    },
    {
      id: 'song-it-is-well',
      title: 'It Is Well with My Soul',
      artist: 'Horatio Spafford / Philip Bliss',
      ccli: '25376',
      copyright: 'Public Domain',
      defaultKey: 'C',
      tempo: 64,
      timeSignature: '4/4',
      themes: ['Peace', 'Trust', 'Affliction', 'Hymn', 'Faith'],
      sequence: ['Verse 1', 'Chorus', 'Verse 2', 'Chorus', 'Verse 3', 'Chorus'],
      notes: 'Written amidst deep grief, anchoring faith in Christ.',
      createdAt: 1710000014000,
      updatedAt: 1710000014000,
      sections: [
        buildSection(
          'iiw-v1',
          'Verse 1',
          'verse',
          'When peace like a [C] river at-[G]-tendeth my [C] way\nWhen [Am] sorrows like [D] sea billows [G] roll\nWhat-[C]-ever my [F] lot, Thou hast [D] taught me to [G] say\nIt is [C] well, it is [F] well [G] with my [C] soul'
        ),
        buildSection(
          'iiw-ch',
          'Chorus',
          'chorus',
          'It is [C] well [G] with my [C] soul\nIt is [F] well, it is [C] well [G] with my [C] soul'
        ),
        buildSection(
          'iiw-v2',
          'Verse 2',
          'verse',
          'Though Satan should [C] buffet, though [G] trials should [C] come\nLet [Am] this blest as-[D]-surance con-[G]-trol\nThat [C] Christ has re-[F]-garded my [D] helpless es-[G]-tate\nAnd hath [C] shed His own [F] blood [G] for my [C] soul'
        ),
        buildSection(
          'iiw-v3',
          'Verse 3',
          'verse',
          'My sin—oh, the [C] bliss of this [G] glorious [C] thought!\nMy [Am] sin, not in [D] part but the [G] whole\nIs [C] nailed to the [F] cross, and I [D] bear it no [G] more\nPraise the [C] Lord, praise the [F] Lord, [G] O my [C] soul!'
        ),
      ],
    },
  ];

  var DEFAULT_SETLISTS = [
    {
      id: 'setlist-sunday-morning',
      name: 'Sunday Morning Worship',
      date: new Date().toISOString().split('T')[0],
      serviceType: 'Morning Worship',
      theme: 'Grace & Adoration',
      items: [
        {
          id: 'item-1',
          type: 'liturgy',
          title: 'Call to Worship & Opening Prayer',
          content: 'Psalm 100: Enter His gates with thanksgiving and His courts with praise!',
          durationMinutes: 3,
        },
        {
          id: 'item-2',
          type: 'song',
          title: '10,000 Reasons (Bless the Lord)',
          songId: 'song-10000-reasons',
          targetKey: 'G',
          durationMinutes: 5,
          notes: 'Leader starts with chorus, warm acoustic intro',
        },
        {
          id: 'item-3',
          type: 'song',
          title: 'Way Maker',
          songId: 'song-way-maker',
          targetKey: 'E',
          durationMinutes: 6,
          notes: 'Build on the bridge with full drums',
        },
        {
          id: 'item-4',
          type: 'scripture',
          title: 'Pastoral Scripture Reading: Ephesians 2:4-10',
          content: 'For by grace you have been saved through faith...',
          durationMinutes: 4,
        },
        {
          id: 'item-5',
          type: 'song',
          title: 'Goodness of God',
          songId: 'song-goodness-of-god',
          targetKey: 'G',
          durationMinutes: 6,
          notes: 'Transposed to G for congregational singability',
        },
        {
          id: 'item-6',
          type: 'song',
          title: 'In Christ Alone',
          songId: 'song-in-christ-alone',
          targetKey: 'D',
          durationMinutes: 5,
          notes: 'Quiet reflective closing song',
        },
      ],
      createdAt: 1710000000000,
      updatedAt: 1710000000000,
    },
  ];

  global.SanctuaryData = {
    SERVICE_TYPES: SERVICE_TYPES,
    DEFAULT_SONGS: DEFAULT_SONGS,
    DEFAULT_SETLISTS: DEFAULT_SETLISTS,
    buildSection: buildSection,
  };
})(window);
