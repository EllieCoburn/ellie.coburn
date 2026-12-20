/**
 * "A Note from Ellie": the personal letter on each service page (DESIGN.md §7.10),
 * replacing the "Scope of Service" notes (Ellie, 2026-12-20). The boundaries those
 * notes stated now live in each service's questions (faq.ts).
 *
 * Postpartum, Home Organization, Housekeeping ("Family and Household Support" in her
 * brief), Consultation and End-of-Life are Ellie's own words (2026-12-20); keep them as
 * written. Infancy & Childhood, Kitchen & Pantry and Family Concierge were drafted from
 * what the site already says, for her review (WEBSITE_COPY_AUDIT.md).
 *
 * Her brief also included notes for Overnight Care (part of Postpartum, so not
 * duplicated) and Photography (not a service on the site). They are kept below,
 * unpublished.
 */
import type { ServiceSlug } from "./types";

export interface ServiceNote {
  heading: string;
  paragraphs: string[];
  /** The sign-off. */
  signature: string;
  published: boolean;
}

const sign = "Ellie";

export const serviceNotes: Partial<Record<ServiceSlug, ServiceNote>> = {
  postpartum: {
    heading: "Someone to care for you, too.",
    paragraphs: [
      "Some days, the most helpful thing I can do is take your baby for a few hours so you can crawl back into bed. Other days, it's making you breakfast, changing your sheets, catching up on laundry, and sitting beside you on the couch while you tell me about your birth.",
      "Maybe your toddler is having a particularly hard time adjusting to their new sibling, and you would love an afternoon to spend just with them. Maybe you're feeling overwhelmed by the sheer volume of information surrounding newborn care and would appreciate having someone experienced to talk things through with. Maybe you would simply like to take a long, uninterrupted shower.",
      "One of the things I love most about postpartum work is the opportunity to become familiar enough with a family that I can begin to anticipate what would be helpful without them having to ask. I know how exhausting it can be to manage the very people who are there to help you.",
      "And while I will undoubtedly spend a great deal of time caring for your baby, I want you to know that I'm there to care for you, too.",
    ],
    signature: sign,
    published: true,
  },

  "infancy-childhood": {
    // Drafted for Ellie's review (2026-12-20), from the page and its questions.
    heading: "Your routines, kept the way you keep them.",
    paragraphs: [
      "Before I care for your children for the first time, I'd like to hear how your days actually go: when naps happen, what lunch usually looks like, which stuffed animal has to come along, and what bedtime involves in your house.",
      "Children settle more easily when the person looking after them does things the way their parents do. I follow your routines, the foods you've chosen, and the way you handle the harder moments, rather than arriving with a set of rules of my own.",
      "I'm also very happy to sit on the floor. A good part of any afternoon with a toddler happens down there, building towers that are about to be knocked over, and I take that part as seriously as the rest.",
      "When you come home, you'll hear what we did, what everyone ate, and anything worth knowing, so you can pick up right where I left off.",
    ],
    signature: sign,
    published: true,
  },

  housekeeping: {
    // Ellie's "Family and Household Support" note (2026-12-20).
    heading: "You can leave the dishes in the sink.",
    paragraphs: [
      "There is an extraordinary amount of work involved in keeping a household running, and so much of it goes unnoticed until it hasn't been done.",
      "Someone has to remember that the children are outgrowing their clothes, that there are only two diapers left in the changing table, that the sheets need changing, and that everyone will, rather predictably, need to eat dinner again tonight.",
      "One of my favorite parts of working with a family regularly is getting to know the inner workings of their home. Where everything belongs, how they like things done, what tends to get away from them during a particularly busy week.",
      "My hope is that, over time, my presence means you have fewer things to remember, fewer things to delegate, and a little more time to spend however you would like.",
    ],
    signature: sign,
    published: true,
  },

  organization: {
    heading: "You don't need to tidy up before I come over.",
    paragraphs: [
      "I know how vulnerable it can feel to invite someone into your home, particularly when you're inviting them into the very spaces you've been closing the door on for months.",
      "I have children. I have a household to manage. I know how quickly a perfectly functional kitchen counter can become the permanent residence of three school projects, a stack of unopened mail, and an assortment of things that apparently belong to no one.",
      "I'm much more interested in understanding how your family uses a space than I am in making it look a particular way. I want you to be able to find what you need, put things away easily, and maintain whatever we create together long after I've gone home.",
      "And for what it's worth, you can keep the sentimental things. We'll find a place for them. Nothing will be thrown away or donated without checking with you first.",
    ],
    signature: sign,
    published: true,
  },

  "kitchen-pantry": {
    // Drafted for Ellie's review (2026-12-20), from the page and its questions.
    heading: "Dinner, already taken care of.",
    paragraphs: [
      "Few questions come around as reliably as what everyone is going to eat tonight, and it usually arrives at the end of the day, when nobody has much patience left for it.",
      "I start with how your household actually eats: the meals your children reliably finish, the ones the adults have been missing, the ingredient someone refuses to touch, and how much time you realistically have on a weeknight.",
      "From there, I'll shop, cook in your kitchen with your own pots and pans, and leave the refrigerator stocked and labeled, so the next few dinners are mostly a matter of reheating. If the pantry needs sorting along the way, I'll check with you before anything is thrown out.",
    ],
    signature: sign,
    published: true,
  },

  "family-concierge": {
    // Drafted for Ellie's review (2026-12-20), from the page and its questions.
    heading: "One less list to keep in your head.",
    paragraphs: [
      "A surprising amount of family life happens in the margins of the day: the return that has to go back before the window closes, the gift for Saturday's birthday party, the appointment that still hasn't been booked.",
      "None of it is difficult on its own. What wears people down is the sheer number of small obligations, and the fact that someone has to keep track of every one of them.",
      "I'd like to take a share of that list off your hands. We'll agree on what I look after, how purchases are made, and how you'd like to hear from me, so you're never left wondering whether something got done.",
    ],
    signature: sign,
    published: true,
  },

  consultation: {
    heading: "You know your child better than anyone.",
    paragraphs: [
      "I've spent a great deal of my adult life studying, teaching, caring for, and raising children. I have also found myself standing in my own kitchen, completely perplexed by the behavior of one of my children, wondering what on earth to do next.",
      "Parenting has a wonderfully humbling way of reminding us that knowing a great deal about child development and knowing what to do on a particularly difficult Tuesday afternoon are two very different things.",
      "When we sit down together, I want to hear about your child, your family, what's been happening, what you've already tried, and what feels realistic for you. I'm happy to bring my education and experience to the conversation, and I'm equally interested in what you've learned from being your child's parent.",
      "My hope is that you leave our conversation with a better understanding of what might be happening and a few practical things you feel comfortable trying at home.",
    ],
    signature: sign,
    published: true,
  },

  "end-of-life-bereavement": {
    heading: "There is no right way to do this.",
    paragraphs: [
      "There are very few circumstances in which I think it's particularly helpful to tell someone how they ought to be feeling. Grief is certainly one of them.",
      "You may want someone to sit with you and listen to stories about the person you love. You may want help making sure your children have clean clothes for school, that there's something in the refrigerator for dinner, or that the people coming and going from your home have what they need.",
      "You may simply want someone nearby who is comfortable with the quiet.",
      "Whatever our time together looks like, you will never need to entertain me, reassure me, or find the words to explain how you're feeling.",
    ],
    signature: sign,
    published: true,
  },
};

/** Ellie's notes for offerings without a page of their own. Never rendered. */
export const unpublishedNotes: Record<string, ServiceNote> = {
  overnight: {
    heading: "Go back to sleep. I've got this.",
    paragraphs: [
      "I appreciate just how much trust is involved in handing someone your baby, particularly in the middle of the night when you're exhausted and still getting acquainted with one another.",
      "We'll spend time talking through your baby's routines, feeding preferences, the little things that seem to settle them, and what you would ideally like your nights to look like.",
      "If you're breastfeeding, I can bring your baby to you, make sure you have everything you need, and take over the diapering and resettling afterward. If we're bottle feeding, you may prefer to sleep through as much of the night as possible.",
      "And if you wake up and decide you'd quite like to snuggle your baby at three in the morning, that's perfectly fine, too. They're your baby.",
    ],
    signature: sign,
    published: false,
  },
  photography: {
    heading: "The things you'll want to remember.",
    paragraphs: [
      "I'm particularly fond of the photographs that might seem relatively unremarkable at the time.",
      "The way your child still fits into the crook of your arm. The little hand absentmindedly playing with your hair. The particularly ridiculous expression your toddler makes when they're trying very hard to make you laugh.",
      "As a parent, I've become acutely aware of how many things our children quietly outgrow without us ever realizing we're experiencing them for the last time.",
      "I think that's a large part of why I love photography as much as I do. I get to give families something tangible to remember all of those wonderfully ordinary things by.",
    ],
    signature: sign,
    published: false,
  },
};

/** The published note for a service, if any. */
export function serviceNote(slug: ServiceSlug): ServiceNote | null {
  const n = serviceNotes[slug];
  return n && n.published && n.paragraphs.length > 0 ? n : null;
}

export const noteLabel = "A Note from Ellie";
