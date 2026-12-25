type ServiceExample = {
    name: string;
    category: string;
    description: string;
};

const fallback: ServiceExample = {
    name: "e.g. Consultation",
    category: "e.g. Consultations",
    description: "e.g. what the client gets",
};

const examples: Record<string, ServiceExample> = {
    NAILS: {
        name: "e.g. Manicure with gel polish",
        category: "e.g. Manicure",
        description: "e.g. filing, cuticle care and gel polish",
    },
    HAIR: {
        name: "e.g. Haircut and blow-dry",
        category: "e.g. Cuts",
        description: "e.g. wash, cut and styling",
    },
    BARBER: {
        name: "e.g. Haircut and beard",
        category: "e.g. Beard",
        description: "e.g. cut, beard shaping and hot towel",
    },
    BEAUTY: {
        name: "e.g. Facial cleansing",
        category: "e.g. Face",
        description: "e.g. cleansing, exfoliation and mask",
    },
    MASSAGE: {
        name: "e.g. Relaxing massage",
        category: "e.g. Massage",
        description: "e.g. full-body massage with warm oil",
    },
    FITNESS: {
        name: "e.g. Personal training",
        category: "e.g. One to one",
        description: "e.g. warm-up, strength exercises and stretching",
    },
};

/** Placeholder texts that sound like the specialist's own work. */
export function serviceExample(professionCode?: string): ServiceExample {
    return examples[professionCode ?? ""] ?? fallback;
}
