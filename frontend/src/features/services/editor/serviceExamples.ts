type ServiceExample = {
    name: string;
    category: string;
    description: string;
};

const fallback: ServiceExample = {
    name: "e.g. Consultation",
    category: "Consultations",
    description: "e.g. what the client gets",
};

const examples: Record<string, ServiceExample> = {
    NAILS: {
        name: "e.g. Manicure with gel polish",
        category: "Manicure",
        description: "e.g. filing, cuticle care and gel polish",
    },
    HAIR: {
        name: "e.g. Haircut and blow-dry",
        category: "Cuts",
        description: "e.g. wash, cut and styling",
    },
    BARBER: {
        name: "e.g. Haircut and beard",
        category: "Beard",
        description: "e.g. cut, beard shaping and hot towel",
    },
    BEAUTY: {
        name: "e.g. Facial cleansing",
        category: "Face",
        description: "e.g. cleansing, exfoliation and mask",
    },
    MASSAGE: {
        name: "e.g. Relaxing massage",
        category: "Massage",
        description: "e.g. full-body massage with warm oil",
    },
    FITNESS: {
        name: "e.g. Personal training",
        category: "One to one",
        description: "e.g. warm-up, strength exercises and stretching",
    },
};

/** Example texts that sound like the specialist's own work; the category can also be taken as is. */
export function serviceExample(professionCode?: string): ServiceExample {
    return examples[professionCode ?? ""] ?? fallback;
}
