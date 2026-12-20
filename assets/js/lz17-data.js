window.LZ_ARTICLES = {
  'choose-laboratory-shaker': {
    fig: 'assets/img/gallery/8850988.webp',
    sim: 'shaker', fam: 'shaker', vid: 'assets/video/cat/sh.mp4',
    take: ['Match the motion to the sample: orbital for general mixing, linear for extractions, 3D or rocking for gentle work.', 'Check platform size, load and clamps against the vessels you use most.', 'Choose an incubator shaker when temperature matters as much as motion.'],
    body: [
      ['Start with the motion', '<p>A shaker is defined first by how its platform moves. <b>Orbital</b> shakers move in a small circle and suit most everyday mixing, from dissolving reagents to growing cultures in flasks. <b>Linear</b> (reciprocating) shakers move back and forth, which works well for extractions and for vessels laid on their side.</p><p><b>3D, gyratory and rocking</b> motions are gentler. They are common for staining gels, washing membranes and any sample that should not foam or shear.</p>', 'sim'],
      ['Size it for your vessels', '<p>List the flasks, tubes, plates or bottles you use most, then check the platform size, the maximum load and the available clamps or racks. A platform that fits your largest batch today usually saves a second purchase later.</p><p>Speed range and orbit size matter too. Larger orbits move more liquid in big flasks, while small orbits suit microplates. Compare the speed range on the specification sheet with your methods.</p>'],
      ['Decide on temperature control', '<p>If your work depends on a set temperature, such as culture growth or enzyme reactions, an <b>incubator shaker</b> holds the chamber at temperature while it shakes. If room temperature is fine, a standard open-platform shaker is simpler and takes less space.</p>'],
      ['Think about the people using it', '<p>Clear displays, timers and a stable base make a shaker easier to share. If several people use one unit, agree on a simple booking routine and keep a short log of settings that work for each method.</p>', 'check']
    ],
    check: ['Listed the vessels and volumes I use most', 'Picked a motion type for my samples', 'Checked platform size and maximum load', 'Compared the speed range with my methods', 'Decided whether I need temperature control']
  },
  'magnetic-vs-hotplate-stirrer': {
    fig: 'assets/img/gallery/8539949.webp',
    sim: 'stirrer', fam: 'stirrer', vid: 'assets/video/cat/st.mp4',
    take: ['A magnetic stirrer spins a stir bar using a rotating magnet under the plate.', 'A hotplate stirrer adds a heated top plate, so you can stir and heat together.', 'Volume, viscosity and stir bar size decide how well either one mixes.'],
    body: [
      ['How a magnetic stirrer works', '<p>Under the top plate, a motor turns a magnet. A coated stir bar placed in the vessel follows that magnet and spins, mixing the liquid without anything entering from above. It is quiet, easy to clean and suits most aqueous solutions.</p>', 'sim'],
      ['When you need heat as well', '<p>A <b>hotplate stirrer</b> combines the same stirring with a heated top plate. It is the usual choice for dissolving solids that need warmth, preparing media or running reactions at a set temperature. Many models accept an external temperature probe for better control of the liquid itself.</p><p>Remember that the plate stays hot after it is switched off, and take extra care with flammable solvents near any heated surface.</p>'],
      ['Volume, viscosity and stir bars', '<p>Each stirrer lists a maximum stirring volume, usually for water. Thicker liquids need more torque or a slower speed. Pick a stir bar that suits the vessel: too small and the liquid barely moves, too large and it may knock against the glass.</p><p>If the bar jumps or decouples, lower the speed and bring it back up gradually.</p>', 'check']
    ],
    check: ['Know the largest volume I need to stir', 'Know whether my work needs heating', 'Have stir bars that fit my vessels', 'Know where the hot plate warning applies in my lab']
  },
  'ultrasonic-cleaner-care': {
    fig: 'assets/img/gallery/8940480.webp',
    sim: 'ultra', fam: 'ultrasonic', vid: 'assets/video/cat/us.mp4',
    take: ['Never run the bath dry; fill it to the marked level.', 'Use a basket so items do not rest on the tank bottom.', 'Change the solution when it looks dirty and dry the tank at the end of the day.'],
    body: [
      ['Why care matters', '<p>An ultrasonic cleaner works by creating tiny bubbles that form and collapse in the liquid, a process called cavitation. That action reaches into small gaps that brushes miss. Keeping the tank, solution and load in good condition keeps cleaning results consistent.</p>', 'sim'],
      ['Every day', '<p>Fill the tank to the marked level before switching on, and never run it empty. Use the cleaning solution recommended for your items and place them in a basket or beaker so they do not sit directly on the tank floor. At the end of the day, drain the tank, wipe it and leave it to dry.</p>'],
      ['Every week', '<p>Replace the solution whenever it looks cloudy or dirty, since a spent solution cleans poorly. Check the drain, lid and cable, and wipe the outside of the unit. Fresh solution benefits from a few minutes of running before use, which drives out dissolved gas.</p>'],
      ['Every month', '<p>Inspect the tank for marks or uneven wear and note anything unusual in the equipment log. Many labs run a simple check, such as the foil test described in the manufacturer guidance, to see whether cavitation is even across the tank.</p>', 'check']
    ],
    check: ['Tank filled to the marked level before use', 'Items placed in a basket, not on the tank floor', 'Solution replaced when dirty', 'Tank drained and dried at the end of the day', 'Monthly check noted in the log']
  },
  'organised-lab-bench': {
    fig: 'assets/img/gallery/8540819.webp',
    sim: null, fam: null,
    take: ['Give every bench a clear layout of zones.', 'Label contents, date and owner on everything.', 'Agree shared routines for common equipment.'],
    body: [
      ['1. Zone the bench', '<p>Keep a clean zone, a working zone and a waste zone, and keep them in the same place every day. People who share the bench learn where to look and where not to put things.</p>'],
      ['2. Label everything', '<p>Every bottle, tube and box should show what it contains, the date and whose it is. A label that takes five seconds can save an hour of guessing later.</p>'],
      ['3. Clean as you go', '<p>Wipe spills straight away and return tools when you finish with them. A bench that is reset at the end of each task is ready for the next person.</p>'],
      ['4. Share equipment fairly', '<p>Use a simple booking sheet for shared instruments and write down the settings that work. A short log beside each instrument helps the whole team.</p>'],
      ['5. Review together', '<p>Spend a few minutes each week looking at what slowed the team down. Small fixes agreed together tend to stick.</p>', 'check']
    ],
    check: ['Bench zones agreed', 'Labelling rule agreed', 'Booking sheet for shared equipment', 'Weekly five-minute review']
  },
  'degassing-with-ultrasound': {
    fig: 'assets/img/gallery/32769363.webp',
    sim: 'ultra', simMode: 1, fam: 'ultrasonic',
    take: ['Dissolved gas can form bubbles that disturb pumps and detectors.', 'An ultrasonic bath is a quick, common way to reduce dissolved gas.', 'Watch for warming and loss of volatile components.'],
    body: [
      ['Why dissolved gas causes trouble', '<p>Liquids hold dissolved air. When pressure or temperature changes, that gas can come out as bubbles, which may upset pumps, flow cells and readings. This is why many methods ask for degassed solvents.</p>', 'sim'],
      ['How an ultrasonic bath helps', '<p>Placing the solvent bottle in an ultrasonic bath encourages small bubbles to gather and rise out of the liquid. Loosen the cap first so gas can escape. Many labs combine ultrasound with gentle vacuum for a better result.</p>'],
      ['What to watch for', '<p>The bath warms over time, and warming can change the composition of mixed or volatile solvents. Keep runs short, check the temperature and follow your method. For the most demanding work, inline degassers or other methods may be specified instead.</p>', 'check']
    ],
    check: ['Cap loosened before degassing', 'Run time kept short', 'Bath temperature checked', 'Method requirements followed']
  },
  'temperature-controlled-shaking': {
    fig: 'assets/img/gallery/8531343.webp',
    sim: 'shaker', simMode: 0, fam: 'shaker',
    take: ['An incubator shaker controls temperature while it shakes.', 'Fill volume, speed and flask type all affect aeration.', 'Keep the door closed and check temperature uniformity.'],
    body: [
      ['What an incubator shaker adds', '<p>Cultures and many reactions depend on both mixing and a steady temperature. An incubator shaker encloses the platform in a heated, and sometimes cooled, chamber so both stay controlled together.</p>', 'sim'],
      ['Speed, volume and vessels', '<p>Aeration depends on how much liquid is in the flask, how fast it moves and the shape of the flask. Flasks filled to only a fraction of their volume, and baffled flasks, generally transfer more oxygen than full, plain ones. Follow your protocol and keep settings consistent between runs.</p>'],
      ['Good habits', '<p>Open the door only when needed, since every opening lets the temperature drift. Balance the load across the platform, and check now and then that the chamber reads the temperature you expect.</p>', 'check']
    ],
    check: ['Protocol temperature and speed noted', 'Fill volume set for each flask', 'Load balanced on the platform', 'Temperature checked with a reference']
  },
  'glassware-in-the-bath': {
    fig: 'assets/img/gallery/9628843.webp',
    sim: 'ultra', fam: 'ultrasonic',
    take: ['Most glassware and metal instruments clean well in an ultrasonic bath.', 'Load items in a basket and keep them off the tank floor.', 'Keep flammable solvents out of the tank itself.'],
    body: [
      ['What goes in', '<p>Glassware, metal tools and many plastic parts clean well, especially items with small gaps or threads. Load them in a basket so the liquid reaches every surface and nothing rests on the tank floor.</p>', 'sim'],
      ['What stays out', '<p>Do not pour flammable solvents into the tank. If a method needs a solvent, place it in a beaker that sits in the water bath instead, and follow your lab safety rules. Check with the item manufacturer before cleaning delicate or coated parts.</p>'],
      ['After cleaning', '<p>Rinse items to remove cleaning solution, dry them and inspect them. Replace the bath solution once it looks dirty.</p>', 'check']
    ],
    check: ['Items in a basket', 'No flammable solvent in the tank', 'Delicate parts checked first', 'Items rinsed and dried after cleaning']
  },
  'equipping-a-teaching-lab': {
    fig: 'assets/img/gallery/9574512.webp',
    sim: null, fam: null,
    take: ['Start from the experiments in the course, not a catalogue.', 'Plan quantities per group and add a margin for repairs.', 'Budget for training, maintenance and consumables too.'],
    body: [
      ['List the experiments', '<p>Write down every practical session in the course. For each one, list the instruments, glassware and consumables it needs.</p>'],
      ['Work out quantities', '<p>Decide how many students work in each group and how many groups run at once. That tells you how many of each instrument you need, plus a small margin for repairs.</p>'],
      ['Prioritise durability and safety', '<p>Teaching labs see heavy use. Choose robust instruments with simple controls, clear safety features and easy cleaning.</p>'],
      ['Plan space and power', '<p>Check bench space, sockets and ventilation for every instrument, especially anything that heats.</p>'],
      ['Budget beyond the purchase', '<p>Include training for staff, regular maintenance and the consumables each session will use, so the lab keeps running after day one.</p>', 'check']
    ],
    check: ['Experiments listed', 'Quantities per group worked out', 'Space and power checked', 'Training and maintenance budgeted']
  }
};
