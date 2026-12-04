import 'leaflet/dist/leaflet.css';
import { AttributionControl, ImageOverlay, TileLayer } from 'react-leaflet';
import { OSM_ATTRIBUTION, OSM_TILES } from '@/lib/map';

type Props = {
    type: 'osm' | 'historisch';
    historicImage?: string | null;
    historicBounds?: [[number, number], [number, number]] | null;
};

/**
 * De ondergrond van de kaart: OpenStreetMap, of een eigen historische kaart
 * (werkt dan ook zonder internet, technisch ontwerp 10.4).
 */
export function BaseLayer({ type, historicImage, historicBounds }: Props) {
    if (type === 'historisch' && historicImage && historicBounds) {
        return (
            <>
                <ImageOverlay
                    url={historicImage}
                    bounds={historicBounds}
                    className="kaart-historisch"
                />
                <AttributionControl prefix={false} position="bottomright" />
            </>
        );
    }

    return (
        <>
            <TileLayer
                url={OSM_TILES}
                attribution={OSM_ATTRIBUTION}
                maxNativeZoom={19}
                maxZoom={20}
                className="kaart-tegels"
                crossOrigin={false}
                keepBuffer={4}
            />
            <AttributionControl prefix={false} position="bottomright" />
        </>
    );
}
