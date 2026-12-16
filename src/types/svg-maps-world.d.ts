declare module "@svg-maps/world" {
  export interface WorldMapLocation {
    id: string;
    name: string;
    path: string;
  }
  export interface WorldMapData {
    label: string;
    viewBox: string;
    locations: WorldMapLocation[];
  }
  const worldMap: WorldMapData;
  export default worldMap;
}
