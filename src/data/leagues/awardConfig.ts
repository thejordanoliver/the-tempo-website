const AWARD_CONFIG: Record<
  string,
  { value: string; label: string; title: string }[]
> = {
  nba: [
    { label: "MVP", value: "mvp", title: "NBA MVP" },
    { label: "ROTY", value: "roy", title: "NBA Rookie of the Year" },
    { label: "DPOY", value: "dpoy", title: "NBA Defensive Player of the Year" },
    { label: "6MOY", value: "sixthman", title: "NBA Sixth Man of the Year" },
    { label: "COY", value: "coy", title: "NBA Coach of the Year" },
    { label: "MIP", value: "mip", title: "NBA Most Improved Player" },
    { label: "FMVP", value: "fmvp", title: "NBA Finals MVP" },
  ],
  wnba: [
    { label: "MVP", value: "mvp", title: "WNBA MVP" },
    { label: "ROTY", value: "roy", title: "WNBA Rookie of the Year" },
    {
      label: "DPOY",
      value: "dpoy",
      title: "WNBA Defensive Player of the Year",
    },
    { label: "6MOY", value: "sixthman", title: "WNBA Sixth Man of the Year" },
    { label: "COY", value: "coy", title: "WNBA Coach of the Year" },
    { label: "MIP", value: "mip", title: "WNBA Most Improved Player" },
  ],
  cfb: [
    { label: "Heisman Trophy", value: "heisman", title: "Heisman Trophy" },
    {
      label: "AP Player of the Year",
      value: "apoy",
      title: "AP Player of the Year",
    },
    { label: "Walter Camp POY", value: "camp", title: "Walter Camp POY" },
    { label: "Maxwell Award", value: "maxwell", title: "Maxwell Award" },
    {
      label: "Fred Biletnikoff Award",
      value: "biletnikoff",
      title: "Fred Biletnikoff Award",
    },
    { label: "Doak Walker Award", value: "doak", title: "Doak Walker Award" },
    { label: "John Mackey Award", value: "mackey", title: "John Mackey Award" },
    { label: "Lou Groza Award", value: "groza", title: "Lou Groza Award" },
    {
      label: "Dave Rimington Trophy",
      value: "rimington",
      title: "Dave Rimington Trophy",
    },
    { label: "Outland Trophy", value: "outland", title: "Outland Trophy" },
    { label: "Jim Thorpe Award", value: "thorpe", title: "Jim Thorpe Award" },
    {
      label: "Bronko Nagurski Award",
      value: "nagurski",
      title: "Bronko Nagurski Award",
    },
    { label: "Dick Butkus Award", value: "butkus", title: "Dick Butkus Award" },
    {
      label: "Ted Hendricks Award",
      value: "hendricks",
      title: "Ted Hendricks Award",
    },
    { label: "Lombardi Award", value: "lombardi", title: "Lombardi Award" },
    { label: "Ronnie Lott Trophy", value: "lott", title: "Ronnie Lott Trophy" },
    {
      label: "Davey O\u2019Brien Award",
      value: "obrien",
      title: "Davey O\u2019Brien Award",
    },
    { label: "Manning Award", value: "manning", title: "Manning Award" },
    {
      label: "Johnny Unitas Award",
      value: "unitas",
      title: "Johnny Unitas Award",
    },
    {
      label: "AP Coach of the Year",
      value: "apcoy",
      title: "AP Coach of the Year",
    },
    {
      label: "AFCA Coach of the Year",
      value: "afca",
      title: "AFCA Coach of the Year",
    },
  ],
  mcbb: [
    {
      label: "Men's AP Player of the Year",
      value: "apoy",
      title: "Men's AP Player of The Year",
    },
    {
      label: "Men's Naismith Award",
      value: "naismith",
      title: "Men's Naismith Award",
    },
    {
      label: "Men's Kareem Abdul-Jabbar Award",
      value: "kareem",
      title: "Men's Kareem Abdul-Jabbar Award",
    },
    {
      label: "Men's Bob Cousy Award",
      value: "cousy",
      title: "Men's Bob Cousy Award",
    },
    {
      label: "Men's Julius Erving Award",
      value: "erving",
      title: "Men's Julius Erving Award",
    },
    {
      label: "Men's Karl Malone Award",
      value: "malone",
      title: "Men's Karl Malone Award",
    },
    {
      label: "Men's Jerry West Award",
      value: "west",
      title: "Men's Jerry West Award",
    },
    {
      label: "Men's Wooden Award",
      value: "wooden",
      title: "Men's Wooden Award",
    },
  ],
  wcbb: [
    {
      label: "Women's AP Player of the Year",
      value: "apoy",
      title: "Women's AP Player of The Year",
    },
    {
      label: "Women's Defensive Player of the Year",
      value: "dpoy",
      title: "Women's Defensive Player of The Year",
    },
    {
      label: "Women's Naismith Award",
      value: "naismith",
      title: "Women's Naismith Award",
    },
    {
      label: "Women's Lisa Leslie Award",
      value: "mcclain",
      title: "Women's Lisa Leslie Award",
    },
    {
      label: "Women's Nancy Lieberman Award",
      value: "lieberman",
      title: "Women's Nancy Lieberman Award",
    },
    {
      label: "Women's Wooden Award",
      value: "wooden",
      title: "Women's Wooden Award",
    },
  ],
  nfl: [
    { label: "MVP", value: "mvp", title: "NFL Most Valuable Player" },
    {
      label: "OROY",
      value: "ropoy",
      title: "NFL Offensive Rookie of the Year",
    },
    {
      label: "DROY",
      value: "rdpoy",
      title: "NFL Defensive Rookie of the Year",
    },
    { label: "OPOY", value: "opoy", title: "NFL Offensive Player of the Year" },
    { label: "DPOY", value: "dpoy", title: "NFL Defensive Player of the Year" },
    {
      label: "Coach of the Year",
      value: "coy",
      title: "NFL Coach of the Year",
    },
  ],
  nhl: [
    { label: "MVP", value: "mvp", title: "NHL Most Valuable Player" },
    {
      label: "James Norris Memorial Trophy",
      value: "norris",
      title: "James Norris Memorial Trophy",
    },
    {
      label: "Frank J. Selke Trophy",
      value: "selke",
      title: "NHL Frank J. Selke Trophy",
    },
    {
      label: "Coach of the Year",
      value: "coy",
      title: "NHL Coach of the Year",
    },
  ],
  mlb: [
    { label: "MVP", value: "mvp", title: "MLB Most Valuable Player" },
    {
      label: "Cy Young Award",
      value: "young",
      title: "Cy Young Award",
    },
    {
      label: "Jackie Robinson Rookie of The Year",
      value: "roy",
      title: "Jackie Robinson Rookie of The Year",
    },
    {
      label: "Manager of the Year",
      value: "coy",
      title: "MLB Manager of the Year",
    },
  ],
};
export { AWARD_CONFIG };
