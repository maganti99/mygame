// Categories, questions and answers from Jeopardy.xlsx ("Categories" and "Answers" tabs).
// Each question: [points, question, answer]. Leave answer as '' until you have it.
// After editing, just restart the server: changed content is reloaded automatically
// (team names and scores are kept; tiles become available again).
export const CATEGORIES = [
  { name: 'Telugu Movie Songs', questions: [
    [100, 'Identify the first line of the song ("pallavi") based on this audio ("charnam")', ''],
    [200, 'Identify the first line of the song ("pallavi") based on this audio ("charnam")', ''],
    [300, 'Identify the first line of the song ("pallavi") based on this audio ("charnam")', ''],
    [400, 'Identify the first line of the song ("pallavi") based on this audio ("charnam")', ''],
    [500, 'Identify the first line of the song ("pallavi") based on this starting music', ''],
  ]},
  { name: 'Picture Identification', questions: [
    [100, 'Identify the celebrity based on the picture', ''],
    [200, 'Identify the movie name, based on the picture', ''],
    [300, 'Identify the celebrity based on the picture', ''],
    [400, 'Identify the person based on the picture', ''],
    [500, 'Identify all the persons in this picture', ''],
  ]},
  { name: 'General Knowledge', questions: [
    [100, 'Name the Tallest building in New York', 'One World Trade Center'],
    [200, "Name the country where world's largest Hindu temple (by area) resides, outside India", 'Cambodia (Asia)'],
    [300, "How many 2's are between 1 & 100", '20'],
    [400, "'Four corners monument' is the place where 4 US states meet. Name the 4 states", 'Arizona, Utah, New Mexico, Colorado'],
    [500, 'TBD', 'TBD'],
  ]},
  { name: 'Indian Movie Questions', questions: [
    [100, 'What is hero Prabhas first movie name', 'Eeshwar'],
    [200, 'Name 3 movies in which Rajamouli acted', 'Sye, Yamadonga, Rainbow, Magadheera, Eega, Bahubali-1, RRR, Kalki 2898 AD'],
    [300, 'What is movie in which both Allu Arjun & Ram charan acted', 'Yevadu'],
    [400, 'Whats is Rajinikanth name in movie Jailer 2', '"Tiger" Muthuvel Pandian'],
    [500, 'Name the 3 movies in which both Krishnam Raju & Prabhas acted', 'Billa, Rebel, Radhe Shyam'],
  ]},
  { name: 'Abbr & Full Forms', questions: [
    [100, "What is full form of car company 'BMW'", 'Bavarian Motor Works (Bayerische Motoren Werke)'],
    [200, "What is full form of 'POTUS', used in White house", 'President Of the United States'],
    [300, "What is full form of 'AM' in the time", 'Ante Meridiem'],
    [400, "This 1990's hindi movie was commonly called 'DDLJ'. What is the full form", 'Dilwale Dulhania Le Jayenge'],
    [500, "What is the full form of 'ZIP' in postal zipcode", 'Zone Improvement Plan'],
  ]},
];
