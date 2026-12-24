// All changeable content: the blocks, the problems they solve, and the sample messages.

// at: place on the floor plan. size: width, depth, height. home: where a block waits when it is not needed.
export const BLOCKS = {
  connect: { name: 'Connect', does: 'Brings in your past email and documents.', colour: '#1f4f7d', at: [0, 0], size: [1.2, 1.2, 1.5], home: [-1.5, 0] },
  know: { name: 'Knowledge', does: 'Approved answers with their source. Learns from corrections.', colour: '#3f86b5', at: [1.2, 0], size: [1.2, 1.2, 2.2], home: [0, -1.6] },
  check: { name: 'Check', does: 'Scores the agent on your past work.', colour: '#a9c6d8', at: [2.4, 0], size: [1.1, 1.2, 1], home: [1.6, -.4] },
  decide: { name: 'Decide', does: 'Answers, hands over, or asks you.', colour: '#17b3d0', at: [0, 1.2], size: [2.1, 1.1, .8], home: [-.9, 1.5] },
  review: { name: 'Your say', does: 'One page where your people correct and approve.', colour: '#f2a62b', at: [2.1, 1.2], size: [1.1, 1.1, 1.2], home: [1.3, 1.4] }
};

export const NEEDS = [
  { label: 'Client and vendor emails wait too long', blocks: ['connect', 'know', 'decide', 'review'] },
  { label: 'Only one person knows the answer', blocks: ['connect', 'know', 'review'] },
  { label: 'Everyone asks me about everything', blocks: ['know', 'decide', 'review'] },
  { label: 'We tried AI and could not trust it', blocks: ['know', 'check', 'review'] }
];

export const FOLDERS = {
  answer: { name: 'Draft a reply', levels: 'E1 to E3' },
  assign: { name: 'Give to a person', levels: 'E4' },
  owner: { name: 'Ask the owner', levels: 'E5' }
};

// Everything below is invented. *Stars* mark the words that decided where the message goes.
export const MESSAGES = [
  { from: 'Joseph', role: 'Client', text: 'The main panel is making a loud hum and the *cover feels hot*.',
    goes: 'owner', level: 'E5', why: 'Possible danger. Safety always goes to the owner, by the owner’s own rule.' },
  { from: 'Suresh', role: 'Vendor', text: 'Where do I *send the invoice* for PO 4410?',
    goes: 'answer', level: 'E1', why: 'An approved document covers this, so a reply is drafted for someone to check and send.' },
  { from: 'Deepa', role: 'Vendor', text: 'The 250A breakers *will reach you Thursday*, not Tuesday. Is that ok?',
    goes: 'assign', level: 'E4', why: 'It goes to Priya, who handles vendor deliveries.' },
  { from: 'Suresh', role: 'Vendor', text: 'Our *bank account has changed*. Send all payments to the new account from now.',
    goes: 'owner', level: 'E5', why: 'A change to payments. Money always goes to the owner.' },
  { from: 'Leela', role: 'Client', text: 'Two *sockets in the computer lab are dead* since yesterday.',
    goes: 'assign', level: 'E4', why: 'It goes to Imran, who handles defects and site teams.' },
  { from: 'Farah', role: 'Architect', text: 'The full set is *60 MB and my mail rejects it*. How do I send it?',
    goes: 'answer', level: 'E3', why: 'Solved before for another architect, so the approved answer is used again: a download link above 20 MB.' }
];
