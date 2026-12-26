export const fronts = {
  caprica: {
    name: 'Caprica',
    title: 'Fall of the Twelve Colonies',
    sector: 'Yahren 7348 • Evacuation plaza',
    orders: 'Hold the evac beacon for three waves. Eliminate the Gold Command Centurion to clear the shuttle.',
    lore: 'At Cimtar, the peace armistice gave the Cylons their opening. With the battlestars under attack, Raiders struck the Twelve Colonies. Adama is gathering every ship that can still fly. This shuttle carries the last families in the plaza to the Rag-Tag Fleet.',
    comms: [
      ['Adama', 'Cimtar was a trap. All Twelve Colonies are under attack.'],
      ['Apollo', 'Hold that beacon. We still have Capricans on the ground.'],
      ['Starbuck', 'Incoming Raiders! Get those survivors to the Rag-Tag Fleet.'],
      ['Apollo', 'Shuttle clear. Setting course for Galactica.'],
    ],
  },
  kobol: {
    name: 'Kobol',
    title: 'Lost Planet of the Gods',
    sector: 'Tomb of the Ninth Lord',
    orders: 'Clear the ambush and shoot all three scanner pylons. Break the command garrison at the tomb.',
    lore: 'The Book of the Word tells how the tribes left Kobol. Twelve founded the Colonies. The Thirteenth set out for Earth. Adama believes the tomb of the Ninth Lord may hold a record of that journey. Cylon scanners are tracking the search party through the ruins.',
    comms: [
      ['Adama', 'The Book of the Word brought us here. Find the path of the Thirteenth Tribe.'],
      ['Apollo', 'Cylon scanners on the terraces. Shoot the red cores.'],
      ['Adama', 'Guard the tomb. The ancient Lords of Kobol left us a trail.'],
      ['Apollo', 'Scanners silent. The search party can enter the tomb.'],
    ],
  },
  carillon: {
    name: 'Carillon',
    title: 'The Tylium Trap',
    sector: 'Ovion mines • Outer garrison',
    orders:
      'Cross the perimeter, shoot the three fuel-jamming relays and eliminate the gold commander’s guard before ignition.',
    lore: 'The fleet crossed the Nova of Madagon in search of tylium. Beneath the resort on Carillon, the Ovions work the mines for the Cylons. Baltar is counting on a fleet stranded without fuel. Get inside the outpost and open a channel for the tankers.',
    comms: [
      ['Tigh', 'Galactica’s tylium reserves are critical. Breach the perimeter.'],
      ['Starbuck', 'Baltar set us up. The Ovion mines are crawling with Cylons!'],
      ['Tigh', 'Heavy guard inbound. Get out before the mines ignite.'],
      ['Starbuck', 'Tankers away. Let’s leave Baltar the fireworks!'],
    ],
  },
}
export type Planet = keyof typeof fronts
export const weapons = ['Laser pistol', 'Pulse carbine', 'Cylon rifle']
