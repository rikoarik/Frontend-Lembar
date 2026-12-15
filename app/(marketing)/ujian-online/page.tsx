import { featureMetadata, featurePage } from '../Feature';
export const generateMetadata = () => featureMetadata('exam');
export default function Page() {
  return featurePage('exam');
}
