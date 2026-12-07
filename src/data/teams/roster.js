function decodeRosterResponse(value) {
  const body = value && typeof value === "object" ? value : {};
  const players = Array.isArray(body.players) ? body.players : [];
  if (body.representation !== "indexed-v1")
    return {
      players,
      sections: Array.isArray(body.sections) ? body.sections : [],
    };
  if (!Array.isArray(body.sections)) throw new Error("Invalid roster sections");
  return {
    players,
    sections: body.sections.map((value2) => {
      const section = value2;
      if (
        !section ||
        typeof section.title !== "string" ||
        !Array.isArray(section.indices) ||
        !section.indices.every(
          (index) =>
            Number.isSafeInteger(index) && index >= 0 && index < players.length,
        )
      )
        throw new Error("Invalid roster section indices");
      return {
        title: section.title,
        data: section.indices.map((index) => players[index]),
      };
    }),
  };
}
export { decodeRosterResponse };
