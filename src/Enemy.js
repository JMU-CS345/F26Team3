class Enemy{
  static inventory = [1, 2, 3, 4, 5, 6, 7, 8, 9];
  constructor() {
    const hWidth = 200
    this.HealthBar = new HealthBar(100, canvasWidth - 100 - hWidth, 50, hWidth, 20);
    this.poison = false; // if player casts a spell that does dmg over time this flag is true;
  }


}
