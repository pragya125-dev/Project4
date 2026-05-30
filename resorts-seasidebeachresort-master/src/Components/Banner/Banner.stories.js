import { MemoryRouter } from 'react-router-dom'
import Banner from './Banner'

export default {
  component: Banner,
  title: 'Banner',
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <MemoryRouter>
        <Story />
      </MemoryRouter>
    ),
  ],
}

export const Default = {}
