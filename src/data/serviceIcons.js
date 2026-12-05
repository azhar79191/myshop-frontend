import {
  GiFarmer,
  GiMicroscope,
  GiSpray,
  GiTestTubes,
  GiWrench,
  GiDeliveryDrone,
  GiInsectJaws,
  GiPlantRoots,
  GiMushroomGills,
  GiFertilizerBag,
  GiSeedling,
  GiCheckMark,
  GiTeacher,
  GiPriceTag,
  GiTruck,
} from 'react-icons/gi'

export const serviceIcons = [
  { value: 'GiFarmer', label: 'Farmer', icon: GiFarmer },
  { value: 'GiMicroscope', label: 'Crop diagnosis', icon: GiMicroscope },
  { value: 'GiSpray', label: 'Spraying', icon: GiSpray },
  { value: 'GiTestTubes', label: 'Soil testing', icon: GiTestTubes },
  { value: 'GiWrench', label: 'Repairs', icon: GiWrench },
  { value: 'GiDeliveryDrone', label: 'Drone', icon: GiDeliveryDrone },
  { value: 'GiInsectJaws', label: 'Pest control', icon: GiInsectJaws },
  { value: 'GiPlantRoots', label: 'Plant roots', icon: GiPlantRoots },
  { value: 'GiMushroomGills', label: 'Fungus care', icon: GiMushroomGills },
  { value: 'GiFertilizerBag', label: 'Fertilizer', icon: GiFertilizerBag },
  { value: 'GiSeedling', label: 'Seedling', icon: GiSeedling },
  { value: 'GiCheckMark', label: 'Quality', icon: GiCheckMark },
  { value: 'GiTeacher', label: 'Advice', icon: GiTeacher },
  { value: 'GiPriceTag', label: 'Pricing', icon: GiPriceTag },
  { value: 'GiTruck', label: 'Delivery', icon: GiTruck },
]

export const getServiceIcon = (value) =>
  serviceIcons.find((option) => option.value === value)?.icon || GiSpray
