/** The kinds of stokvel a member can start. `purpose` is what the API stores. */
export const KINDS: Record<"Local" | "Professional", { purpose: string; name: string; text: string }[]> = {
  Local: [
    { purpose: "savings", name: "Savings club", text: "Umgalelo. Save all year, share out in December." },
    { purpose: "rotating", name: "Rotating group", text: "Gooi-gooi. One member gets the pot each time." },
    { purpose: "groceries", name: "Grocery stokvel", text: "Buy in bulk for the festive season." },
    { purpose: "burial", name: "Burial society", text: "Help with funeral costs when a family needs it." },
    { purpose: "school", name: "School fees", text: "Uniforms, books and fees, ready for January." },
    { purpose: "coins", name: "Coin club", text: "Small change every week. Good for a first group." },
  ],
  Professional: [
    { purpose: "investment", name: "Investment circle", text: "Invest together, with minutes and voting." },
    { purpose: "property", name: "Property group", text: "Save for a deposit, land or building." },
    { purpose: "business", name: "Business capital", text: "Traders and owners fund stock and tools." },
    { purpose: "workplace", name: "Workplace savings", text: "Colleagues save on payday." },
    { purpose: "network", name: "Professional network", text: "Nurses, teachers, taxi owners and others." },
    { purpose: "events", name: "Travel and events", text: "Weddings, holidays and big birthdays." },
  ],
};
