import { featureMetadata, featurePage } from '../Feature';
export const generateMetadata = () => featureMetadata('pdf');
export default function Page() {
  return featurePage('pdf');
}
