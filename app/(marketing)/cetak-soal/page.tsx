import { featureMetadata, featurePage } from '../Feature';
export const generateMetadata = () => featureMetadata('print');
export default function Page() {
  return featurePage('print');
}
